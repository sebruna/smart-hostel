import { useState, useEffect, useRef } from "react";
import { Printer, X, Loader2,  } from "lucide-react";
import api from "../../api/api";
import { useAuth } from "../../context/AuthContext";

export default function Reciept() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showReceipt, setShowReceipt] = useState(false);
  const [currentReceipt, setCurrentReceipt] = useState(null);
  const [filter, setFilter] = useState("");
  const receiptRef = useRef(null);

  const {user} = useAuth();

  const fetchPayments = async () => {
      setLoading(true);
      const res = await api.get("/finance/payments");
      setPayments(res.data.data);
      setLoading(false);
  };
  useEffect(()=>{fetchPayments()},[]);

    const handlePrint = () => {
        const content = receiptRef.current.innerHTML;
        const win = window.open('', '', 'height=700,width=400');
        win.document.write(`
            <html><head><title>${currentReceipt.receipt_number}</title>
            <style>
                body{font-family:Courier, monospace; padding:20px}
                .box{max-width:350px; margin:auto; border:1px dashed #000; padding:15px}
                .row{display:flex; justify-content:space-between; margin:5px 0; font-size:13px}
                .center{text-align:center}
                .bold{font-weight:bold}
                hr{border:none; border-top:1px dashed #000; margin:10px 0}
            </style>
            </head><body>${content}</body></html>`);
        win.document.close();
        win.print();
    };
    
    const filtered = payments.filter(p=> p.student_name === user.username.split(" ")[0]+" "+user.username.split(" ")[1]);

    if (loading) return <div className="p-20 flex justify-center"><Loader2 className="animate-spin"/></div>;

    return (
        <div className="p-4 space-y-4">
            {/* PAYMENTS TABLE */}
            <div className="bg-white rounded-2xl border p-4">
                <div className="flex justify-between mb-4">
                    <h2 className="font-bold">Payments / Receipts</h2>
                    <input value={filter} onChange={e=>setFilter(e.target.value)} placeholder="Search name or RCP..." className="border rounded-xl px-3 py-1 text-sm"/>
                </div>
                <table className="w-full text-sm text-center">
                    <thead className="text-xs text-gray-500"><tr><th className="text-left">Receipt</th><th>Student</th><th>Amount</th><th>Action</th></tr></thead>
                    <tbody>
                        {filtered.filter(p=> (p.student_name+p.receipt_number).toLowerCase().includes(filter.toLowerCase())).map(p=>(
                            <tr key={p.payment_id} className="border-t">
                                <td className="py-2 font-mono text-xs text-left">{p.receipt_number}</td>
                                <td>{p.student_name}<span className="block text-xs text-gray-400">{p.admission_number}</span></td>
                                <td className="font-bold">UGX {Number(p.amount_paid).toLocaleString()}</td>
                                <td><button onClick={()=>{setCurrentReceipt(p); setShowReceipt(true)}} className="mx-auto bg-black text-white px-3 py-1 rounded-lg text-xs flex items-center gap-1"><Printer className="w-3 h-3"/> Print</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
                
            {/* RECEIPT MODAL - This is the important part */}
            {showReceipt && currentReceipt && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-[380px] p-4">
                        <div className="flex justify-between mb-3"><h3 className="font-bold">Receipt</h3><button onClick={()=>setShowReceipt(false)}><X className="w-5 h-5"/></button></div>

                        {/* THIS IS WHAT PRINTS */}
                        <div ref={receiptRef} className="bg-white text-black p-4 border border-dashed border-black font-mono text-[13px]">
                            <div className="center">
                                <h2 className="bold text-[16px]">HOSTEL MANAGEMENT SYSTEM</h2>
                                <p>Fee Payment Receipt</p>
                            </div>
                            <hr/>
                            <div className="row"><span>Receipt No:</span><span className="bold">{currentReceipt.receipt_number}</span></div>
                            <div className="row"><span>Payment ID:</span><span>{currentReceipt.payment_id}</span></div>
                            <div className="row"><span>Date:</span><span>{new Date(currentReceipt.paid_at).toLocaleString()}</span></div>
                            <hr/>
                            <div className="row"><span>Student:</span><span className="bold">{currentReceipt.student_name}</span></div>
                            <div className="row"><span>Adm No:</span><span>{currentReceipt.admission_number}</span></div>
                            <div className="row"><span>Fee ID:</span><span>{currentReceipt.student_fee_id}</span></div>
                            <hr/>
                            <div className="row"><span>Method:</span><span>{currentReceipt.payment_method}</span></div>
                            <div className="row"><span>Amount:</span><span className="bold">UGX {Number(currentReceipt.amount_paid).toLocaleString()}</span></div>
                            {currentReceipt.transaction_reference && <div className="row"><span>Txn Ref:</span><span>{currentReceipt.transaction_reference}</span></div>}
                            <hr/>
                            <div className="row"><span>Received By:</span><span className="bold">{currentReceipt.received_by_user}</span></div>
                            <div className="center" style={{marginTop:'10px'}}>
                                <p>--- Thank You ---</p>
                            </div>
                        </div>

                        <button onClick={handlePrint} className="w-full mt-4 bg-black text-white py-2.5 rounded-xl flex justify-center gap-2"><Printer className="w-4 h-4"/> Print Receipt</button>
                    </div>
                </div>
            )}
        </div>
    );
}