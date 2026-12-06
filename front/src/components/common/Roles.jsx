import { useState, useEffect } from "react";
import { Shield, Plus, X, Loader2, Edit3, Trash2, Search } from "lucide-react";
import api from "../../api/api";

export default function Roles() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [filter, setFilter] = useState("");

  // useState form with prev => fix (never empty)
  const [form, setForm] = useState({
    name: "",
    description: ""
  });

  // getAllRoles
  const fetchRoles = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/roles");
      setRoles(data.data || data || []);
    } finally { setLoading(false); }
  };
  useEffect(()=>{fetchRoles()},[]);

  // getRoleById + open edit
  const openEdit = async (role) => {
    // If you need fresh data: const {data} = await api.get(`/roles/${role._id}`); // getRoleById
    setEditingRole(role);
    setShowModal(true);
  };

  const openCreate = () => {
    setEditingRole(null);
    setForm({ role_name: "", description: ""});
    setShowModal(true);
  };

  // createRole / updateRole
  const handleSave = async (e) => {
    e.preventDefault();
    console.log("ROLE PAYLOAD:", form); // now shows data, not empty

    if (editingRole) {
      await api.put(`/roles/${editingRole.role_id}`, form); // updateRole
    } else {
      await api.post("/roles", form); // createRole
    }
    setShowModal(false);
    fetchRoles();
  };

  // deleteRole
  const handleDelete = async (id) => {
    if(!confirm("Delete this role? Users with this role will lose access.")) return;
    await api.delete(`/roles/${id}`);
    fetchRoles();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  if (loading) return <div className="p-20 flex justify-center"><Loader2 className="animate-spin w-8 h-8"/></div>;

  const filtered = roles.filter(r => r.role_name?.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-bold flex items-center gap-2"><Shield /> Roles & Permissions</h1>
        <button onClick={openCreate} className="bg-black text-white px-4 py-2 rounded-xl flex items-center gap-2 text-sm"><Plus className="w-4 h-4"/> New Role</button>
      </div>

      <div className="bg-white rounded-2xl border p-4 space-y-4">
        <div className="relative w-64"><Search className="w-4 h-4 absolute left-3 top-3 text-gray-400"/><input value={filter} onChange={e=>setFilter(e.target.value)} placeholder="Search roles..." className="pl-9 pr-3 py-2 border rounded-xl text-sm outline-none w-full"/></div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(role => (
            <div key={role.role_id} className="border rounded-2xl p-4 space-y-3 hover:shadow-sm transition">
              <div className="flex justify-between"><div><p className="font-bold capitalize">{role.role_name}</p><p className="text-xs text-gray-500 mt-1">{role.description || "No description"}</p></div><div className="flex gap-1"><button onClick={()=>openEdit(role)} className="p-2 hover:bg-gray-100 rounded-lg"><Edit3 className="w-4 h-4"/></button><button onClick={()=>handleDelete(role.role_id)} className="p-2 hover:bg-red-50 text-red-600 rounded-lg"><Trash2 className="w-4 h-4"/></button></div></div>
            </div>
          ))}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 max-h-[90vh] overflow-auto">
            <div className="flex justify-between mb-4"><h3 className="font-bold">{editingRole ? "Edit Role" : "Create Role"}</h3><button onClick={()=>setShowModal(false)}><X className="w-5 h-5"/></button></div>

            <form onSubmit={handleSave} className="space-y-4">
              <input required name="role_name" value={form.role_name} onChange={handleChange} placeholder="Role name e.g. warden, accountant, security" className="w-full border rounded-xl px-4 py-2.5 outline-none focus:border-black"/>
              <input name="description" value={form.description} onChange={handleChange} placeholder="Description" className="w-full border rounded-xl px-4 py-2.5 outline-none focus:border-black"/>

              <button type="submit" className="w-full bg-black text-white py-2.5 rounded-xl">{editingRole ? "Update Role" : "Create Role"}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}