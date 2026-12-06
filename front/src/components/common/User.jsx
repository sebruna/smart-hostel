import { useState, useEffect } from "react";
import { Users, Plus, X, Loader2, Trash2, Search, Shield, Eye } from "lucide-react";
import api from "../../api/api";
import { useAuth } from "../../context/AuthContext";

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showModals, setShowModals] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [filter, setFilter] = useState("");

  const {user} = useAuth();

  // FIXED - never empty
  const [form, setForm] = useState({ role_id:"", username:"", email:"", password:"" });

  // getAllUsers + getAllRoles
    const fetchAll = async () => {
        setLoading(true);
        try {
            const [uRes, rRes] = await Promise.all([
                api.get("/users"), // getAllUsers
                api.get("/roles")
            ]);
            setUsers(uRes.data.data || uRes.data || []);
            setRoles(rRes.data.data || rRes.data || []);
        } finally { setLoading(false); }
    };
  useEffect(()=>{fetchAll()},[]);

  // getUserById
    const handleView = async (id) => {
        const { data } = await api.get(`/users/${id}`);
        setShowDetail(data.user || data);
    };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  // registerUser
  const handleCreate = async (e) => {
    e.preventDefault();
    console.log("REGISTER:", form);
    await api.post("/users/register", form); // or POST /users
    setShowModal(false);
    setShowModals(false);
    setForm({ role_id:"", username:"", email:"", password:"" });
    fetchAll();
  };

  // deleteUser
  const handleDelete = async (id) => {
    if(!confirm("Delete this user?")) return;
    await api.delete(`/users/${id}`);
    fetchAll();
  };

  const filtered = users.filter(u =>
    u.username?.toLowerCase().includes(filter.toLowerCase()) ||
    u.email?.toLowerCase().includes(filter.toLowerCase())
  );

  if (loading) return <div className="p-20 flex justify-center"><Loader2 className="animate-spin w-8 h-8"/></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-bold flex items-center gap-2"><Users /> Staff Users ({filtered.length})</h1>
        <button onClick={()=>setShowModal(true)} className="bg-black text-white px-4 py-2 rounded-xl flex items-center gap-2 text-sm"><Plus className="w-4 h-4"/> Add Staff</button>
      </div>

      <div className="bg-white rounded-2xl border p-4">
        <div className="relative mb-4 w-64"><Search className="w-4 h-4 absolute left-3 top-3 text-gray-400"/><input value={filter} onChange={e=>setFilter(e.target.value)} placeholder="Search users..." className="pl-9 pr-3 py-2 border rounded-xl text-sm outline-none w-full"/></div>
       
        <div className="overflow-auto">
          <table className="w-full text-center text-sm">
            <thead className="text-xs text-gray-500 bg-gray-50"><tr><th className="text-left py-3 px-4">Name</th><th>Role</th><th>Status</th><th>Created</th><th className="text-right px-4">Actions</th></tr></thead>
            <tbody>{filtered.filter(u =>u.user_id !== user.user_id).map(u=>(
              <tr key={u.user_id} className="border-t hover:bg-gray-50">
                <td className="py-3 text-left px-4"><p className="font-medium">{u.username}</p><p className="text-xs text-gray-500">{u.email}</p></td>
                <td><span className="inline-flex items-center gap-1 bg-gray-100 border px-2.5 py-1 rounded-full text-xs capitalize"><Shield className="w-3 h-3"/>{u.role_name}</span></td>
                <td className="text-xs">{u.is_active === 1 ? "Active" :"Not Active" || '-'}</td>
                <td className="text-xs text-gray-500">{new Date(u.created_at).toLocaleDateString()}</td>
                <td className="py-3 px-4 text-right flex justify-end gap-1">
                  <button onClick={()=>handleView(u.user_id)} className="p-2 hover:bg-gray-100 rounded-lg"><Eye className="w-4 h-4"/></button>
                  <button onClick={()=>handleDelete(u.user_id)} className="p-2 hover:bg-red-50 text-red-600 rounded-lg"><Trash2 className="w-4 h-4"/></button>
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </div>
      
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6">
            <div className="flex justify-between mb-4"><h3 className="font-bold">Register Staff</h3><button onClick={()=>setShowModal(false)}><X className="w-5 h-5"/></button></div>
            <form onSubmit={handleCreate} className="space-y-3">
              <input required name="username" value={form.username} onChange={handleChange} placeholder="Full Name" className="w-full border rounded-xl px-4 py-2.5 outline-none focus:border-black"/>
              <input required type="email" name="email" value={form.email} onChange={handleChange} placeholder="Email" className="w-full border rounded-xl px-4 py-2.5 outline-none focus:border-black"/>
              <input required type="text" name="password" value={form.password} onChange={handleChange} placeholder="Password" className="w-full border rounded-xl px-4 py-2.5 outline-none focus:border-black"/>
              <select required name="role_id" value={form.role_id} onChange={handleChange} className="w-full border rounded-xl px-4 py-2.5 outline-none focus:border-black">
                <option value="">Select Role</option>
                {roles.map(r=><option key={r.role_id} value={r.role_id}>{r.role_name}</option>)}
              </select>
              <button className="w-full bg-black text-white py-2.5 rounded-xl">Create User</button>
            </form>
          </div>
        </div>
      )}

      {showDetail && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 space-y-3">
            <div className="flex justify-between"><h3 className="font-bold">User Detail</h3><button onClick={()=>setShowDetail(null)}><X className="w-5 h-5"/></button></div>
            <p className="font-bold">{showDetail.data.username}</p>
            <p className="text-sm text-gray-600">{showDetail.data.email}</p>
            <p className="text-sm">Role: {showDetail.data.role_name}</p>
            <p className="text-xs text-gray-500">Created: {new Date(showDetail.data.created_at).toLocaleString()}</p>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * <input value={student} onChange={e=>setStudent(e.target.value)} placeholder="Search student..." className="pl-9 pr-3 py-2 border mb-0 rounded-xl text-sm outline-none w-full"/>
                    {student && <div className="w-full px-4 pb-2.5 mt-0 outline-none bg-gray-500">
                        {students.filter(s=>s.first_name.toLowerCase().includes(student.toLowerCase()) || 
                        s.last_name.toLowerCase().includes(student.toLowerCase())).map(s=>
                        <p className="border-b-1 hover:bg-white" key={s.student_id} onClick={()=>{setPaymentForm({...paymentForm, student_fee_id:s.student_id}); setStudent(s.first_name +" " +s.last_name)}} >{s.first_name} {s.last_name}</p>)}
                    </div>}
 */