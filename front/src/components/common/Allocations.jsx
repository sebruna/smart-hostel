import { useState, useEffect } from "react";
import { BedDouble, Plus, X, Loader2, Search, LogOut, Calendar, User, DoorOpen } from "lucide-react";
import api from "../../api/api";
import { useAuth } from "../../context/AuthContext";

export default function Allocations() {
    const [allocations, setAllocations] = useState([]);
    const [beds, setBeds] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [filter, setFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("Active"); // active | all | checked_out

    const {students} = useAuth();

    // FIXED FORM - never empty
    const [form, setForm] = useState({
      student_id: "",
      bed_id: "",
      start_date: new Date().toISOString().split('T')[0],
      end_date:""
    });
    const [student, setStudent] = useState("");

    // getAllAllocations + helpers
    const fetchAll = async () => {
      setLoading(true);
      try {
          const [aRes, rRes, bRes] = await Promise.all([
              api.get("/allocations"), // getAllAllocations
              api.get("/rooms"),
              api.get(`/rooms/beds`),
          ]);
          setAllocations(aRes.data?.data || aRes.data || []);
          setRooms(rRes.data?.data || rRes.data || []);
          setBeds(bRes.data?.data || bRes.data || []);
      } finally { setLoading(false); }
    };
    useEffect(()=>{fetchAll()},[]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    // createAllocation
    const handleCreate = async (e) => {
        e.preventDefault();
        console.log("ALLOCATE:", form);
      
        // Backend expects student_id and bed_id
        const payload = {
            student_id: form.student_id,
            bed_id: form.bed_id,
            start_date: form.start_date,
            end_date: form.end_date
        };

        await api.post("/allocations", payload);
        setShowModal(false);
        setForm({ student_id: "", bed_id: "", start_date: new Date().toISOString().split('T')[0], end_date:"" });
        fetchAll();
    };

    // checkoutAllocation
    const handleCheckout = async (id) => {
        if(!confirm("Check-out student? Bed will become free.")) return;
        await api.put(`/allocations/${id}/checkout`); // checkoutAllocation
        // If your backend is PUT: await api.put(`/allocations/${id}/checkout`)
        fetchAll();
    };

    const filtered = allocations.filter(a => {
        const matchesSearch = (a.student_name ).toLowerCase().includes(filter.toLowerCase());
        const matchesStatus = statusFilter === "all" ? true : statusFilter === "Active" ? a.status === 'Active' : a.status === 'Checked-Out';
        return matchesSearch && matchesStatus;
    });

    // Only free beds for select
    const freeBeds = beds.filter(b => b.status !== 'Occupied');
    const activeCount = allocations.filter(a => a.status === 'Active').length;

    if (loading) return <div className="p-20 flex justify-center"><Loader2 className="animate-spin w-8 h-8"/></div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-xl font-bold flex items-center gap-2"><BedDouble /> Bed Allocations <span className="text-sm bg-green-100 text-green-700 px-2.5 py-1 rounded-full">{activeCount} active</span></h1>
                <button onClick={()=>setShowModal(true)} className="bg-black text-white px-4 py-2 rounded-xl flex items-center gap-2 text-sm"><Plus className="w-4 h-4"/> Allocate Bed</button>
            </div>

            <div className="flex gap-2 items-center">
                <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
                    <button onClick={()=>setStatusFilter("Active")} className={`px-3 py-1.5 rounded-lg text-sm ${statusFilter==="Active"?"bg-white shadow border":"text-gray-500"}`}>Active</button>
                    <button onClick={()=>setStatusFilter("Checked-Out")} className={`px-3 py-1.5 rounded-lg text-sm ${statusFilter==="Checked-Out"?"bg-white shadow border":"text-gray-500"}`}>Checked Out</button>
                    <button onClick={()=>setStatusFilter("all")} className={`px-3 py-1.5 rounded-lg text-sm ${statusFilter==="all"?"bg-white shadow border":"text-gray-500"}`}>All</button>
                </div>
                <div className="relative ml-auto"><Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400"/><input value={filter} onChange={e=>setFilter(e.target.value)} placeholder="Search student..." className="pl-9 pr-3 py-2 border rounded-xl text-sm outline-none w-64"/></div>
            </div>

            <div className="bg-white rounded-2xl border overflow-hidden">
                <div className="overflow-auto">
                    <table className="w-full text-sm">
                        <thead className="text-xs text-gray-500 bg-gray-50"><tr><th className="text-left py-3 px-4">Student</th><th className="text-left py-3">Room / Bed</th><th className="text-left py-3">Check In</th><th className="text-left py-3">Check Out</th><th className="text-left py-3">Status</th><th className="text-right py-3 px-4">Action</th></tr></thead>
                        <tbody>{filtered.length===0 ? <tr><td colSpan={6} className="text-center py-10 text-gray-400">No allocations</td></tr> : filtered.map(a=>(
                            <tr key={a.allocation_id} className="border-t hover:bg-gray-50">
                                <td className="py-3 px-4"><div className="flex items-center gap-2"><div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center"><User className="w-4 h-4"/></div><div><p className="font-medium">{a.student_name} <span className="text-xs text-gray-400">({a.admission_number || a.student_id})</span></p><p className="text-xs text-gray-500">{a.block_name}</p></div></div></td>
                                <td className="py-3"><p className="flex items-center gap-1"><DoorOpen className="w-3 h-3"/> {a.room_number} / <span className="font-bold">{a.bed_number}</span></p><p className="text-xs text-gray-500">{a.block_name || ""}</p></td>
                                <td className="py-3 text-xs"><span className="flex items-center gap-1"><Calendar className="w-3 h-3"/>{a.start_date ? new Date(a.start_date).toLocaleDateString() : '-'}</span></td>
                                <td className="py-3 text-xs">{a.end_date ? new Date(a.end_date).toLocaleDateString() : '-'}</td>
                                <td className="py-3"><span className={`text-xs px-2 py-1 rounded-full ${a.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{a.status === 'Active' ? 'Active' : 'Checked Out'}</span></td>
                                <td className="py-3 px-4 text-right">{a.status === 'Active' && <button onClick={()=>handleCheckout(a.allocation_id)} className="text-xs bg-red-600 text-white px-3 py-1.5 rounded-lg inline-flex items-center gap-1"><LogOut className="w-3 h-3"/> Checkout</button>}</td>
                            </tr>
                        ))}</tbody>
                    </table>
                </div>
            </div>
                
            {showModal && (
              <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                  <div className="bg-white rounded-2xl w-full max-w-md p-6">
                      <div className="flex justify-between mb-4"><h3 className="font-bold">New Allocation</h3><button onClick={()=>setShowModal(false)}><X className="w-5 h-5"/></button></div>

                      <form onSubmit={handleCreate} className="space-y-3">
                          {/* Student Select - This fixes empty form bug */}
                          <div>
                              <label className="text-xs font-medium text-gray-600">Student</label>
                              <input value={student} onChange={e=>setStudent(e.target.value)} placeholder="Search student..." className="w-full border mb-0 rounded-xl px-4 py-2.5 outline-none"/>
                              {student && <div className="w-full px-4 pb-2.5 mt-0 outline-none bg-white">
                                  {students.filter(s=>s.first_name.toLowerCase().includes(student.toLowerCase()) || 
                                  s.last_name.toLowerCase().includes(student.toLowerCase())).map(s=>
                                  <p className="border-b-1 pl-2 rounded-xl hover:bg-gray-800 hover:text-white hover:p-2" key={s.student_id} onClick={()=>{setForm({...form, student_id:s.student_id}); setStudent(s.first_name +" " +s.last_name)}} >{s.first_name} {s.last_name}</p>)}
                              </div>}
                          </div>

                          <div className="grid grid-cols-1 gap-3">
                              <div>
                                  <label className="text-xs font-medium text-gray-600">Bed (Free: {freeBeds.length})</label>
                                  <select required name="bed_id" value={form.bed_id} onChange={handleChange} className="w-full border rounded-xl px-4 py-2.5 outline-none focus:border-black mt-1">
                                      <option value="">Select Bed</option>
                                      {freeBeds.map(b=><option key={b.bed_id} value={b.bed_id}>{b.bed_number} - Room {b.room_id}</option>)}
                                  </select>
                              </div>
                          </div>

                          <div>
                              <label className="text-xs font-medium text-gray-600">Start Date</label>
                              <input type="date" required name="start_date" value={form.start_date} onChange={handleChange} className="w-full border rounded-xl px-4 py-2.5 outline-none focus:border-black mt-1"/>
                              <label className="text-xs font-medium text-gray-600">End Date</label>
                              <input type="date" required name="end_date" value={form.end_date} onChange={handleChange} className="w-full border rounded-xl px-4 py-2.5 outline-none focus:border-black mt-1"/>
                          </div>

                          <button type="submit" className="w-full bg-black text-white py-2.5 rounded-xl mt-2">Allocate</button>
                      </form>
                  </div>
              </div>
            )}
        </div>
    );
}