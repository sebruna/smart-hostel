import { useState, useEffect, useRef } from "react";
import { ScanLine, Clock, LogIn, LogOut, Search, Loader2 } from "lucide-react";
import jsQR from "jsqr";
import api from "../../api/api";

export default function GateScanner() {
    const [token, setToken] = useState({qr_code_token:"", log_type:"", scanner_device_id:"Main-Gate-Scanner"});
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [logsLoading, setLogsLoading] = useState(true);
    const [filter, setFilter] = useState("");

    // getEntryExitLogs
    const fetchLogs = async () => {
        setLogsLoading(true);
        try {
            const { data } = await api.get("/security/logs"); // getEntryExitLogs
            setLogs(data.data || data || []);
        } finally { setLogsLoading(false); }
    };
    useEffect(() => { fetchLogs(); }, []);

    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const fileInputRef = useRef(null);
    const [status, setStatus] = useState('');
    const [results, setResults] = useState('');
    const [scanning, setScanning] = useState(false);
    const [preview, setPreview] = useState(null);
    const scanRef = useRef(null);

    // ---------- 1. CAMERA MODE ----------
    const startScan = async () => {
        setStatus("Opening camera...");
        setScanning(true);
        setPreview(null);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: "environment" },
            });
            videoRef.current.srcObject = stream;
            await videoRef.current.play();
            scanLoop();
        } catch (err) {
            setStatus("Camera blocked! Allow camera permission.");
            setScanning(false);
        }
    };

    const stopScan = () => {
        setScanning(false);
        if (scanRef.current) cancelAnimationFrame(scanRef.current);
        if (videoRef.current?.srcObject) {
            videoRef.current.srcObject.getTracks().forEach((t) => t.stop());
            videoRef.current.srcObject = null;
        }
    };

    const scanLoop = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !canvas) return;
        if (video.readyState === video.HAVE_ENOUGH_DATA) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imageData.data, imageData.width, imageData.height);
            if (code) {
                handleFound(code.data);
                return;
            }
        }
        scanRef.current = requestAnimationFrame(scanLoop);
    };

    // ---------- 2. IMAGE UPLOAD MODE ----------
    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        stopScan(); // stop camera if running
        setStatus("Reading image...");
        setPreview(URL.createObjectURL(file)); // show preview

    const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                // Draw image to canvas to read pixels
                const canvas = canvasRef.current;
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0);
                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const code = jsQR(imageData.data, imageData.width, imageData.height);
                
                if (code) {
                    handleFound(code.data);
                } else {
                    setStatus("❌ No QR found in this image. Try a clearer photo.");
                }
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    };

    // ---------- 3. COMMON: SEND TO BACKEND ----------
    const handleFound = (qrData) => {
        console.log("QR FOUND:", qrData);
        setToken({...token,qr_code_token:qrData});
        setStatus("QR Found! Sending to backend...");
        stopScan();
    };

    useEffect(() => {
        return () => stopScan();
    }, []);

    // scanQrCode
    const handleScan = async (e) => {
        e.preventDefault();
        setLoading(true);
        setStatus('');
        try {
            const { data } = await api.post("/security/scan", token ); // scanQrCode
            setResults(data);
            setToken({qr_code_token:"", log_type:"", scanner_device_id:"Main-Gate-Scanner"});
            fetchLogs();
        } catch (err) {
            setStatus({ success: false, message: err.response?.data?.message || "Invalid QR" });
        } finally { setLoading(false); }
    };

    const filtered = logs.filter(l =>
        l.student_name?.toLowerCase().includes(filter.toLowerCase()) ||
        l.phone_number.toLowerCase().includes(filter.toLowerCase())
    );
    console.log();

    return (
        <div className="space-y-6">
            <h1 className="text-xl font-bold flex items-center gap-2"><ScanLine /> Gate Control</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* SCANNER */}
                <div className="bg-white rounded-2xl border p-6 space-y-4 h-fit">
                    <h2 className="font-bold">Scan Student QR</h2>
                    <div style={{ maxWidth: 420, margin: "auto", textAlign: "center", padding: 16 }}>
                            <h2>Scan Ticket QR</h2>

                            {/* Camera View */}
                            <video
                                ref={videoRef}
                                style={{
                                    width: "100%",
                                    borderRadius: 10,
                                    background: "#000",
                                    display: scanning ? "block" : "none",
                                }}
                                playsInline
                                muted
                            />

                            {/* Image Preview */}
                            {preview && !scanning && (
                                <img src={preview} alt="uploaded QR" style={{ width: "100%", borderRadius: 10, marginTop: 10 }} />
                            )}

                            {!scanning && !preview && (
                                <div style={{ padding: 30, border: "2px dashed #ccc", borderRadius: 10, color: "#888" }}>
                                    Camera preview / Image preview will show here
                                </div>
                            )}

                            <canvas ref={canvasRef} style={{ display: "none" }} />
                          
                            <p><b>{status}</b></p>
                            {token.qr_code_token && <p style={{ wordBreak: "break-all" }}>Scanned: {token.qr_code_token}</p>}
                          
                            {/* Buttons */}
                            <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
                                {!scanning ? (
                                    <button onClick={startScan} style={btnGreen}>📷 Start Camera</button>
                                ) : (
                                    <button onClick={stopScan} style={btnRed}>Stop Camera</button>
                                )}

                                <button onClick={() => fileInputRef.current.click()} style={btnBlue}>
                                    🖼️ Upload Image
                                </button>
                            </div>
                            
                            {/* Hidden file input */}
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleImageUpload}
                                style={{ display: "none" }}
                            />

                            <p style={{ fontSize: 12, color: "#777", marginTop: 12 }}>
                                Tip: You can screenshot the QR from WhatsApp / Email and upload it here.
                            </p>
                        </div>
                    <form onSubmit={handleScan} className="space-y-3">
                        
                        <select
                            autoFocus
                            value={token.log_type}
                            onChange={e => setToken({...token,log_type:e.target.value})}
                            className="w-full border-2 border-dashed rounded-xl px-4 py-4 outline-none focus:border-black text-center font-mono"
                        ><option value="">Select type</option><option value="Entry">Entry</option><option value="Exit">Exit</option></select>
                        <button disabled={loading} className="w-full bg-black text-white py-3 rounded-xl font-medium flex justify-center items-center gap-2">
                            {loading ? <Loader2 className="animate-spin w-4 h-4"/> : <ScanLine className="w-4 h-4"/>}
                            {loading ? "Verifying..." : "Scan & Log Entry/Exit"}
                        </button>
                    </form>

                    {results && (
                        <div className={`p-4 rounded-xl border ${results.success ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                            <p className="font-bold">{results.success ? "✓ Success" : "✗ Failed"}</p>
                            <p className="text-sm mt-1">{results.message}</p>
                            {results.data?.student && <p className="text-xs mt-1 opacity-70">Room: {results.data?.student?.room || 'N/A'} • {new Date(results.data?.log_details?.timestamp).toLocaleTimeString()}</p>}
                        </div>
                    )} 
                </div>
                
                {/* LOGS */}
                <div className="lg:col-span-2 bg-white rounded-2xl border p-4 space-y-3">
                    <div className="flex justify-between items-center">
                        <h2 className="font-bold flex items-center gap-2"><Clock className="w-4 h-4"/> Entry/Exit Logs ({filtered.length})</h2>
                        <div className="relative"><Search className="w-4 h-4 absolute left-3 top-3 text-gray-400"/><input value={filter} onChange={e=>setFilter(e.target.value)} placeholder="Search" className="pl-9 pr-3 py-2 border rounded-xl text-sm outline-none"/></div>
                    </div>
                    {logsLoading ? <div className="p-10 flex justify-center"><Loader2 className="animate-spin"/></div> : (
                        <div className="overflow-auto max-h-[70vh]">
                            <table className="w-full text-sm">
                                <thead className="text-xs text-gray-500 sticky top-0 bg-white"><tr><th className="text-left py-2">Student</th><th>Type</th><th>Time</th></tr></thead>
                                <tbody>{filtered.map(log => (
                                    <tr key={log.log_id} className="border-t hover:bg-gray-50"><td className="py-2.5 font-medium">{log.student_name}<span className="text-xs text-gray-500 ml-2">{log.phone_number}</span></td><td><span className={`px-2 py-1 m-auto rounded-full text-xs ${log.log_type==='Entry' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'} flex w-fit items-center gap-1`}>{log.log_type==='Entry' ? <LogIn className="w-3 h-3"/> : <LogOut className="w-3 h-3"/>}{log.log_type}</span></td><td className="text-center text-xs text-gray-500">{new Date(log.timestamp).toLocaleString()}</td></tr>
                                ))}</tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

const btnGreen = { padding: "10px 16px", background: "#16a34a", color: "white", border: "none", borderRadius: 8, cursor: "pointer" };
const btnRed = { padding: "10px 16px", background: "#dc2626", color: "white", border: "none", borderRadius: 8, cursor: "pointer" };
const btnBlue = { padding: "10px 16px", background: "#2563eb", color: "white", border: "none", borderRadius: 8, cursor: "pointer" };