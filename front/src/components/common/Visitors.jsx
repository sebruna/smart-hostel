import { useState, useEffect } from "react";
import { Users, LogIn, LogOut, Plus, X, Loader2, Search } from "lucide-react";
import api from "../../api/api";
import { useAuth } from "../../context/AuthContext";

export default function Visitors() {
    const [visitors, setVisitors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ student_id:"", visitor_name:"", visitor_phone:"", national_id:"", purpose_of_visit:"" });
    const [filter, setFilter] = useState("");
    const [student, setStudent] = useState("");

    const { students } = useAuth();

    // getVisitors
    const fetchVisitors = async () => {
        setLoading(true);
        try {
            const { data } = await api.get("/security/visitors");
            setVisitors(data.data || data || []);
        } finally { setLoading(false); }
    };

    useEffect(()=>{
        fetchVisitors();
    },[]);

    // checkInVisitor
    const handleCheckIn = async (e) => {
        e.preventDefault();
        try {
            await api.post("/security/visitors/check-in", form);
            setShowModal(false);
            setForm({ student_id:"", visitor_name:"", visitor_phone:"", national_id:"", purpose_of_visit:"" });
            fetchVisitors();
        } catch (error) {
            console.log(error.response.data);
        }
        
    };

    // checkOutVisitor
    const handleCheckOut = async (id) => {
        if(!confirm("Check-out this visitor?")) return;
        await api.put(`security/visitors/${id}/check-out`);
        fetchVisitors();
    };

    const filtered = visitors.filter(v => v.visitor_name?.toLowerCase().includes(filter.toLowerCase()));
    const inside = filtered.filter(v => !v.check_out_time);
    const history = filtered.filter(v => v.check_out_time);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center"><h1 className="text-xl font-bold flex items-center gap-2"><Users /> Visitors</h1><button onClick={()=>setShowModal(true)} className="bg-black text-white px-4 py-2 rounded-xl flex items-center gap-2"><Plus className="w-4 h-4"/> Check In</button></div>

            <div className="bg-white rounded-2xl border p-4">
                <div className="flex justify-between items-center mb-4"><h2 className="font-bold">Inside Hostel Now ({inside.length})</h2><div className="relative"><Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400"/><input value={filter} onChange={e=>setFilter(e.target.value)} placeholder="Search visitor" className="pl-9 pr-3 py-2 border rounded-xl text-sm outline-none"/></div></div>
                {loading ? <div className="p-10 flex justify-center"><Loader2 className="animate-spin"/></div> : inside.length===0 ? <p className="text-center py-8 text-gray-400 text-sm">No visitors inside</p> : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">{inside.map(v=>(
                        <div key={v.visitor_id} className="border rounded-xl p-3 flex justify-between"><div><p className="font-medium">{v.visitor_name}</p><p className="text-xs text-gray-500">{v.visitor_phone} • To visit: {v.student_name} • {v.purpose_of_visit}</p><p className="text-xs text-green-600 mt-1">In: {new Date(v.check_in_time || v.createdAt).toLocaleString()}</p></div><button onClick={()=>handleCheckOut(v.visitor_id)} className="bg-red-600 text-white px-3 py-1.5 rounded-lg h-fit text-xs flex items-center gap-1"><LogOut className="w-3 h-3"/> Out</button></div>
                    ))}</div>
                )}
            </div>
            
            <div className="bg-white rounded-2xl border p-4">
                <h2 className="font-bold mb-3">History ({history.length})</h2>
                <div className="overflow-auto"><table className="w-full text-sm"><thead className="text-xs text-gray-500"><tr><th className="text-left py-2">Visitor</th><th>Purpose</th><th>In / Out</th></tr></thead><tbody>{history.map(v=><tr key={v.visitor_id} className="border-t"><td className="text-left py-2">{v.visitor_name}</td><td className="text-xs text-center">{v.purpose_of_visit}</td><td className="text-xs text-gray-500 text-center">{new Date(v.check_in_time).toLocaleTimeString()} - {v.check_out_time ? new Date(v.check_out_time).toLocaleTimeString() : '-'}</td></tr>)}</tbody></table></div>
            </div>
            
            {showModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"><div className="bg-white rounded-2xl w-full max-w-sm p-6"><div className="flex justify-between mb-4"><h3 className="font-bold">Check In Visitor</h3><button onClick={()=>setShowModal(false)}><X className="w-5 h-5"/></button></div>
                    <form onSubmit={handleCheckIn} className="space-y-3">
                        <input value={student} onChange={e=>setStudent(e.target.value)} placeholder="Search student..." className="w-full border mb-0 rounded-xl px-4 py-2.5 outline-none"/>
                              {student && <div className="w-full px-4 pb-2.5 mt-0 outline-none bg-white">
                                  {students.filter(s=>s.first_name.toLowerCase().includes(student.toLowerCase()) || 
                                  s.last_name.toLowerCase().includes(student.toLowerCase())).map(s=>
                                  <p className="border-b-1 pl-2 rounded-xl hover:bg-gray-800 hover:text-white hover:p-2" key={s.student_id} onClick={()=>{setForm({...form, student_id:s.student_id}); setStudent(s.first_name +" " +s.last_name)}} >{s.first_name} {s.last_name}</p>)}
                              </div>}
                        <input required name="visitor_name" value={form.visitor_name} onChange={e=>setForm(prev=>({...prev, [e.target.name]: e.target.value}))} placeholder="Visitor Name" className="w-full border rounded-xl mt-3 px-4 py-2.5 outline-none"/>
                        <input required name="visitor_phone" value={form.visitor_phone} onChange={e=>setForm(prev=>({...prev, [e.target.name]: e.target.value}))} placeholder="Phone" className="w-full border rounded-xl px-4 py-2.5 outline-none"/>
                        <input name="national_id" value={form.national_id} onChange={e=>setForm(prev=>({...prev, [e.target.name]: e.target.value}))} placeholder="ID Number" className="w-full border rounded-xl px-4 py-2.5 outline-none"/>
                        <input required name="purpose_of_visit" value={form.purpose_of_visit} onChange={e=>setForm(prev=>({...prev, [e.target.name]: e.target.value}))} placeholder="Purpose" className="w-full border rounded-xl px-4 py-2.5 outline-none"/>
                        <button type="submit" className="w-full bg-black text-white py-2.5 rounded-xl flex justify-center items-center gap-2"><LogIn className="w-4 h-4"/> Check In</button>
                    </form></div>
                </div>
            )}
        </div>
    );
}