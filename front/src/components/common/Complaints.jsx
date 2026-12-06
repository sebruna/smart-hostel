import { useState, useEffect } from "react";
import { MessageSquareWarning, Plus, Loader2, X } from "lucide-react";
import api from "../../api/api";
import { useAuth } from "../../context/AuthContext";

export default function Complaints() {

    const {user} = useAuth();

    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ student_id:user.user_id, subject: "", category: "", details: ""});

    const fetchData = async () => {
        setLoading(true);
        const { data } = await api.get("support/complaints"); // getComplaints
        setItems(data.data || data || []);
        setLoading(false);
    };
    useEffect(()=>{fetchData()},[]);

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await api.post("/support/complaints", form); // createComplaint
            setShowModal(false);
            setForm({ subject: "", description: "", category: "general" });
            fetchData();
        } catch (error) {
            console.log(error.message);
        }
    };
    

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-3"><div className="w-10 h-10 bg-red-500 rounded-xl flex items-center justify-center"><MessageSquareWarning className="w-5 h-5 text-white"/></div><h1 className="text-xl font-bold">Complaints</h1></div>
                {user.role === "Student" && <button onClick={()=>setShowModal(true)} className="bg-black text-white px-4 py-2.5 rounded-xl flex items-center gap-2"><Plus className="w-4 h-4"/> File Complaint</button>}
            </div>

            {loading ? <Loader2 className="animate-spin m-20 mx-auto"/> : (
                <div className="bg-white rounded-2xl border overflow-hidden">
                    <table className="w-full text-sm"><thead className="bg-gray-50 text-gray-500"><tr><th className="px-6 py-3 text-left">Subject</th><th className="px-6 py-3">Category</th><th className="px-6 py-3">Status</th></tr></thead>
                    <tbody>{items.map(c=> <tr key={c.complaint_id} className="border-t"><td className="px-6 py-3 font-medium">{c.subject}<p className="text-xs text-gray-500 font-normal">{c.details}</p></td><td className="px-6 py-3 text-center">{c.category}</td><td className="px-6 py-3 text-center"><span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full text-xs">{c.status||'open'}</span></td></tr>)}</tbody></table>
                </div>
            )}

            {showModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md p-6">
                        <div className="flex justify-between mb-4"><h3 className="font-bold">New Complaint</h3><button onClick={()=>setShowModal(false)}><X className="w-5 h-5"/></button></div>
                        <form onSubmit={handleCreate} className="space-y-3">
                            <input required value={form.subject} onChange={e=>setForm({...form, subject:e.target.value})} placeholder="Subject" className="w-full border rounded-xl px-4 py-2.5 outline-none"/>
                            <select value={form.category} onChange={e=>setForm({...form, category:e.target.value})} className="w-full border rounded-xl px-4 py-2.5 outline-none"><option value='Noise'>Noise</option><option value='Cleanliness'>Cleanliness</option><option value='Roommate'>Roommate</option><option value='Staff'>Staff'Other'</option><option value='Other'>Other</option></select>
                            <textarea required value={form.details} onChange={e=>setForm({...form, details:e.target.value})} placeholder="Describe issue..." className="w-full border rounded-xl px-4 py-2.5 outline-none h-24"/>
                            <button type="submit" className="w-full bg-black text-white py-2.5 rounded-xl">Submit Complaint</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}