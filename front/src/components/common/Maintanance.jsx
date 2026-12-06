import { Check, Clock, Loader2, Plus, Wrench, X } from "lucide-react";
import { useEffect, useState } from "react";
import api from "../../api/api";
import { useAuth } from "../../context/AuthContext";

export default function Maintanance(){

    const {user} = useAuth();
    const [showModal, setShowModal] = useState(false);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({room_id:"", student_id:user.user_id, issue_title:"", description:"", priority:"" });
    const [rooms, setRooms] = useState([]);
    const [room, setRoom] = useState('');

    const fetchData = async () => {
        setLoading(true);
        try {
            const [res, rres] = await Promise.all([
                api.get('/support/maintenance'),
                api.get('/rooms')
            ]);
        setItems(res.data.data);
        setRooms(rres.data.data);
        setLoading(false);
        } catch (error) {
            console.log(error.message);
        }
    }

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await api.post('/support/maintenance', form);
            setShowModal(false);
            fetchData();
        } catch (error) {
            console.log(error);
        }
    }

    const handleUpdate = async (id, status) => {
        console.log(id, status);
        
        try {
            await api.put(`/support/maintenance/${id}`, {status});
            fetchData();
        } catch (error) {
            console.log(error.message);
        }
    }

    useEffect(()=>{fetchData()},[])

    return(
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-500 rounded-xl flex justify-center items-center"><Wrench className="w-5 h-5 text-white"/></div>
                    <h1 className="text-xl font-bold">Maintanance Requests</h1>
                </div>
                {user.role === "Student" && <button onClick={()=> setShowModal(true)} className="bg-black text-white px-4 py-2.5 rounded-xl flex items-center gap-2"><Plus className="w-4 h-4"/>New Request</button>}
            </div>

            <div className="grid gap-3">
                {loading ? <Loader2 className="animate-spin m-20 mx-auto"/>: items.map(m => (
                    <div key={m.created_at} className="bg-white p-4 rounded-2xl border flex justify-between">
                        <div>
                            <p className="font-semibold flex items-center gap-2">{m.issue_title}<span className={`text-xs px-2 py-0.5 rounded-full ${m.priority === 'high'? 'bg-red-600' : 'bg-yellow-100 text-yellow-700'}`}>{m.priority}</span></p>
                            <p className="text-sm text-gray-500">{m.description} @Room {m.room_number}</p>
                            <p className="text-sm text-gray-400 mt-1 flex items-center gap-1"><Clock className="w-3 h-3"/>{m.status} ON {m.status === 'Resolved' ? `${m.resolved_at.split('T')[0]} AT ${m.resolved_at.split('T')[1].split('.')[0]}` : `${m.created_at.split('T')[0]} AT ${m.created_at.split('T')[1].split('.')[0]}`}</p>
                        </div>
                        <div className="flex gap-2">
                            {m.status !== 'Resolved' && <button onClick={()=>handleUpdate(m.request_id, "Resolved")} className="bg-green-600 text-white px-3 py-1 rounded-lg text-sm flex items-center gap-1"><Check className="w-4 h-4"/>Resolve</button>}
                            {m.status === 'Pending' && <button className="bg-black text-white px-3 py-1 rounded-lg text-sm">Start</button>}
                        </div>
                    </div>
                ))}    
            </div>

            {showModal &&
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl w-full max-w-md p-6">
                    <div className="flex justify-between mb-4"><h3 className="font-bold">New Maintenance</h3><button onClick={()=> setShowModal(false)}><X className="w-5 h-5"/></button></div>
                    <form onSubmit={handleCreate} className="space-y-3">
                        <input required value={form.issue_title} onChange={e=>setForm({...form,issue_title:e.target.value})} placeholder="Title e.g. Leaking" className="w-full border rounded-xl px-4 py-2.5 outline-none"/>
                        <textarea required value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Description" className="w-full border rounded-xl px-4 py-2.5 outline-none"></textarea>
                        <input value={room} onChange={e=>setRoom(e.target.value)} placeholder="Search Room..." className="w-full border rounded-xl px-4 py-2.5 outline-none"/>
                    {room && <div className="w-full px-4 pb-2.5 mt-0 cursor-pointer">
                        {rooms.filter(s=> s.room_number.toLowerCase().includes(room.toLowerCase())).map(s=>
                        <p className="border-l-1 m-1 pl-1 hover:bg-gray-500 hover:text-white" key={s.room_id} onClick={()=>{setForm({...form, room_id:s.room_id}); setRoom("Room" +s.room_number +" - " +s.room_type)}} >Room: {s.room_number} - {s.block_name}</p>)}
                    </div>}
                        <select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})} className="w-full border rounded-xl px-4 py-2.5 outline-none">
                            <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
                        </select>
                        <button type="submit" className="w-full bg-black text-white rounded-xl py-2.5 outline-none">Create Request</button>
                    </form>
                </div>
            </div>}
        </div>
    )
}