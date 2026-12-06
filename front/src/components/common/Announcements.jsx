import { useState, useEffect } from "react";
import { Megaphone, Plus, Loader2, X } from "lucide-react";
import api from "../../api/api";
import { useAuth } from "../../context/AuthContext";

export default function Announcements() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ title:"", content:"", target_audience:"", posted_by:"" });

    const {user} = useAuth();

    const fetchData = async () => {
        setLoading(true);
        const { data } = await api.get("/support/announcements"); // getAnnouncements
        setItems(data.data || data || []);
        setLoading(false);
    };
    useEffect(()=>{fetchData()},[]);

    const handleCreate = async (e) => {
        setForm({...form, posted_by:user.user_id})
        e.preventDefault();
        await api.post("/support/announcements", form); // createAnnouncement
        setShowModal(false);
        fetchData();
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-3"><div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center"><Megaphone className="w-5 h-5 text-white"/></div><h1 className="text-xl font-bold">Announcements</h1></div>
                <button onClick={()=>setShowModal(true)} className="bg-black text-white px-4 py-2.5 rounded-xl flex items-center gap-2"><Plus className="w-4 h-4"/> New Announcement</button>
            </div>

            <div className="grid gap-3">{loading ? <Loader2 className="animate-spin m-20 mx-auto"/> : items.map(a=>(
                <div key={a.announcement_id} className="bg-white p-5 rounded-2xl border">
                    <p className="font-bold">{a.posted_by_user}</p><p className="text-sm font-bold text-gray-600 mt-1">{a.title}</p><p className="text-sm text-gray-600 mt-1">{a.content}</p>
                    <p className="text-xs text-gray-400 mt-2">To: {a.target_audience} • {new Date(a.created_at).toLocaleDateString()}</p>
                </div>
            ))}</div>

            {showModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md p-6">
                        <div className="flex justify-between mb-4"><h3 className="font-bold">New Announcement</h3><button onClick={()=>setShowModal(false)}><X className="w-5 h-5"/></button></div>
                        <form onSubmit={handleCreate} className="space-y-3">
                            <input required value={form.title} onChange={e=>setForm({...form, title:e.target.value})} placeholder="Title" className="w-full border rounded-xl px-4 py-2.5 outline-none"/>
                            <textarea required value={form.content} onChange={e=>setForm({...form, content:e.target.value})} placeholder="Message..." className="w-full border rounded-xl px-4 py-2.5 outline-none h-28"/>
                            <select value={form.target_audience} onChange={e=>setForm({...form, target_audience:e.target.value})} className="w-full border rounded-xl px-4 py-2.5 outline-none"><option value="All">All Students</option><option value="Block">Specific Hostel</option><option value="Specific Room">Specific Room</option></select>
                            <button type="submit" className="w-full bg-black text-white py-2.5 rounded-xl">Publish</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}