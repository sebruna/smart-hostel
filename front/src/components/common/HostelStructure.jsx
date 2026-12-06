import { useState, useEffect } from "react";
import { Building2, DoorOpen, Bed, Plus, Trash2, Loader2, X, ChevronRight } from "lucide-react";
import api from "../../api/api";

export default function HostelStructure() {
    const [blocks, setBlocks] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [beds, setBeds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedBlock, setSelectedBlock] = useState(null);
    const [selectedRoom, setSelectedRoom] = useState(null);
    
    const [showBlockModal, setShowBlockModal] = useState(false);
    const [showRoomModal, setShowRoomModal] = useState(false);
    const [showBedModal, setShowBedModal] = useState(false);
    
    const [blockForm, setBlockForm] = useState({  block_name: "", description: "" });
    const [roomForm, setRoomForm] = useState({ block_id: "", floor_number: "", room_number: "", room_type: "", status: "" });
    const [bedForm, setBedForm] = useState({ room_id: "", bed_number: "", status:"" });

    // getBlocks, getRooms
    const fetchAll = async () => {
        setLoading(true);
        try {
          const [bRes, rRes] = await Promise.all([
            api.get("/rooms/blocks"), // getBlocks
            api.get("/rooms") // getRooms
          ]);
          setBlocks(bRes.data.data || bRes.data || []);
          setRooms(rRes.data.data || rRes.data || []);
        } finally { setLoading(false); }
    };
    useEffect(()=>{fetchAll()},[]);

    // getBedsByRoom
    const fetchBeds = async (roomId) => {
        const { data } = await api.get(`/rooms/${roomId}/beds`); // getBedsByRoom
        setBeds(data.data || data || []);
        setSelectedRoom(roomId);
    };

    // createBlock
    const handleCreateBlock = async (e) => {
        e.preventDefault();
        await api.post("/rooms/blocks", blockForm);
        setShowBlockModal(false);
        setBlockForm({ name: "", floor_count: "", description: "" });
        fetchAll();
    };

    // createRoom
    const handleCreateRoom = async (e) => {
        e.preventDefault();
        await api.post("/rooms", { ...roomForm, block_id: roomForm.block_id || selectedBlock  });
        setShowRoomModal(false);
        fetchAll();
    };

    // createBed
    const handleCreateBed = async (e) => {
        e.preventDefault();
        await api.post("/rooms/beds", { ...bedForm, room_id: bedForm.room_id || selectedRoom });
        setShowBedModal(false);
        fetchBeds(selectedRoom);
    };

    // deleteBed
    const handleDeleteBed = async (bedId) => {
        if(!confirm("Delete bed?")) return;
        await api.delete(`/rooms/beds/${bedId}`);
        fetchBeds(selectedRoom);
    };

    const filteredRooms = selectedBlock ? rooms.filter(r => (r.block_id === selectedBlock || r.block?._id === selectedBlock)) : rooms;

    if(loading) return <div className="p-20 flex justify-center"><Loader2 className="animate-spin w-8 h-8"/></div>;

    return (
        <div className="space-y-6">
            <h1 className="text-xl font-bold flex items-center gap-2"><Building2 /> Hostel Structure</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* BLOCKS */}
                <div className="bg-white rounded-2xl border p-4 space-y-3">
                    <div className="flex justify-between items-center"><h2 className="font-bold flex items-center gap-2"><Building2 className="w-4 h-4"/> Blocks ({blocks.length})</h2><button onClick={()=>setShowBlockModal(true)} className="bg-black text-white p-2 rounded-lg"><Plus className="w-4 h-4"/></button></div>
                    <div className="space-y-2">{blocks.map(b=>(
                        <div key={b.block_id} onClick={()=>{setSelectedBlock(b.block_id)}} className={`p-3 rounded-xl border cursor-pointer flex justify-between ${selectedBlock===b.block_id ? 'bg-black text-white border-black':'hover:bg-gray-50'}`}>
                            <div><p className="font-medium">{b.block_name}</p><p className="text-xs opacity-70">{b.description}</p></div><ChevronRight className="w-4 h-4"/>
                        </div>
                    ))}</div>
                </div>
                
                {/* ROOMS */}
                <div className="bg-white rounded-2xl border p-4 space-y-3">
                    <div className="flex justify-between items-center"><h2 className="font-bold flex items-center gap-2"><DoorOpen className="w-4 h-4"/> Rooms ({filteredRooms.length})</h2><button disabled={!selectedBlock} onClick={()=>setShowRoomModal(true)} className="bg-black text-white p-2 rounded-lg disabled:opacity-30"><Plus className="w-4 h-4"/></button></div>
                    {!selectedBlock ? <p className="text-sm text-gray-400 py-10 text-center">Select a block first</p> :
                        <div className="space-y-2">{filteredRooms.map(r=>(
                            <div key={r.room_id} onClick={()=>fetchBeds(r.room_id)} className={`p-3 rounded-xl border cursor-pointer flex justify-between ${selectedRoom===r._id ? 'bg-blue-600 text-white border-blue-600':'hover:bg-gray-50'}`}>
                                <div><p className="font-medium">Room {r.room_number}</p><p className="text-xs opacity-70">Cap: {r.room_type} • Floor {r.floor_number}</p></div><Bed className="w-4 h-4"/>
                            </div>
                        ))}</div>
                    }
                </div>
                
                {/* BEDS */}
                <div className="bg-white rounded-2xl border p-4 space-y-3">
                    <div className="flex justify-between items-center"><h2 className="font-bold flex items-center gap-2"><Bed className="w-4 h-4"/> Beds ({beds.length})</h2><button disabled={!selectedRoom} onClick={()=>setShowBedModal(true)} className="bg-black text-white p-2 rounded-lg disabled:opacity-30"><Plus className="w-4 h-4"/></button></div>
                    {!selectedRoom ? <p className="text-sm text-gray-400 py-10 text-center">Select a room</p> :
                        <div className="space-y-2">{beds.map(bed=>(
                            <div key={bed.bed_id} className="p-3 rounded-xl border flex justify-between items-center">
                                <p className="font-medium">{bed.bed_number} <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${bed.status === 'Occupied' ? 'bg-red-100 text-red-600':'bg-green-100 text-green-600'}`}>{bed.status === 'Occupied' ? 'Occupied':'Free'}</span></p>
                                <button onClick={()=>handleDeleteBed(bed.bed_id)} className="p-1.5 hover:bg-red-50 text-red-600 rounded-lg"><Trash2 className="w-4 h-4"/></button>
                            </div>
                        ))}</div>
                    }
                </div>
            </div>
              
            {/* MODALS */}
            {showBlockModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-sm p-6"><div className="flex justify-between mb-4"><h3 className="font-bold">New Block</h3><button onClick={()=>setShowBlockModal(false)}><X className="w-5 h-5"/></button></div>
                        <form onSubmit={handleCreateBlock} className="space-y-3">
                            <input required value={blockForm.block_name} onChange={e=>setBlockForm({...blockForm, block_name:e.target.value})} placeholder="Block Name e.g. Block A" className="w-full border rounded-xl px-4 py-2.5 outline-none"/>
                            <input value={blockForm.description} onChange={e=>setBlockForm({...blockForm, description:e.target.value})} placeholder="Description" className="w-full border rounded-xl px-4 py-2.5 outline-none"/>
                            <button type="submit" className="w-full bg-black text-white py-2.5 rounded-xl">Create Block</button>
                        </form>
                    </div>
                </div>
            )}

            {showRoomModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-sm p-6"><div className="flex justify-between mb-4"><h3 className="font-bold">New Room</h3><button onClick={()=>setShowRoomModal(false)}><X className="w-5 h-5"/></button></div>
                        <form onSubmit={handleCreateRoom} className="space-y-3">
                            <input required type="number" value={roomForm.room_number} onChange={e=>setRoomForm({...roomForm, room_number:e.target.value})} placeholder="Room Number e.g. 101" className="w-full border rounded-xl px-4 py-2.5 outline-none"/>
                            <input type="number" value={roomForm.floor_number} onChange={e=>setRoomForm({...roomForm, floor_number:e.target.value})} placeholder="Floor" className="w-full border rounded-xl px-4 py-2.5 outline-none"/>
                            <select required value={roomForm.room_type} onChange={e=>setRoomForm({...roomForm, room_type:e.target.value})} className="w-full border rounded-xl px-4 py-2.5 outline-none">
                                <option >Room Type</option>
                                <option value="Single">Single</option>
                                <option value="Double">Double</option>
                                <option value="Triple">Triple</option>
                                <option value="Quad">Quad</option>
                            </select>
                            <select required value={roomForm.status} onChange={e=>setRoomForm({...roomForm, status:e.target.value})}  className="w-full border rounded-xl px-4 py-2.5 outline-none">
                                <option >Add Status</option>
                                <option value="Available">Available</option>
                                <option value="Occupied">Occupied</option>
                                <option value="Maintenance">Maintenance</option>
                                <option value="Reserved">Reserved</option>
                            </select>
                            <button type="submit" className="w-full bg-black text-white py-2.5 rounded-xl">Create Room</button>
                        </form>
                    </div>
                </div>
            )}

            {showBedModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-sm p-6"><div className="flex justify-between mb-4"><h3 className="font-bold">New Bed</h3><button onClick={()=>setShowBedModal(false)}><X className="w-5 h-5"/></button></div>
                        <form onSubmit={handleCreateBed} className="space-y-3">
                            <input required value={bedForm.bed_number} onChange={e=>setBedForm({...bedForm, bed_number:e.target.value})} placeholder="Bed Number e.g. B1" className="w-full border rounded-xl px-4 py-2.5 outline-none"/>
                            <select value={bedForm.status} onChange={e=>setBedForm({...bedForm, status:e.target.value})}  className="w-full border rounded-xl px-4 py-2.5 outline-none">
                                <option value="">Add Status</option>
                                <option value="Available">Available</option>
                                <option value="Occupied">Occupied</option>
                                <option value="Maintenance">Maintenance</option>
                            </select>
                            <button type="submit" className="w-full bg-black text-white py-2.5 rounded-xl">Create Bed</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}