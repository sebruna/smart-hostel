import { Edit2, Eye, Loader2, Plus, Save, Search, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import api from "../../api/api";
import { useAuth } from "../../context/AuthContext";

export default function Students() {

    const [users, setUsers] = useState([]);
    const [ loading, setLoading] = useState(false);
    const [ search, setSearch] = useState('');
    const [ showModal, setShowModal] = useState(false);
    const [ editingStudent, setEditingStudent] = useState(null);
    const [ veiwingStudent, setVeiwingStudent] = useState(null);
    const [form, setForm] = useState({
            user_id: "",
            first_name: "",
            last_name: "",
            gender: "",
            date_of_birth: "",
            phone_number: "",
            emergency_contact_name: "",
            emergency_contact_phone: "",
            address: "",
        });
    const [ saving, setSaving] = useState(false);
    const [ student, setStudent] = useState('');

    const {students, fetchStudent, user} = useAuth();

    const fetchAll = async () => {
        setLoading(true);
        try {
            const uRes = await api.get("/users")
            setUsers(uRes.data.data || []);
        } finally { setLoading(false); }
    };
    useEffect(()=>{fetchAll()},[]);

    const handleView = async (id) => {
        try {
            const { data } = await api.get(`/students/${id}`);
            setVeiwingStudent(data.data)
        } catch (error) {
            console.log(error.message);
        }
    }

    const handDelete = async (id) => {
        if(!confirm('Delete this student')) return;
        try {
            const { data } = await api.delete(`/students/${id}`);
            fetchStudent();
        } catch (error) {
            console.log(error.message);
        }
    }

    const openEdit = (student) => {
        setEditingStudent(student);
        setForm({
          user_id: student.user_id || "",
          first_name: student.first_name || "",
          last_name: student.last_name || "",
          gender: student.gender || "",
          date_of_birth: student.date_of_birth ? student.date_of_birth.split('T')[0] : "",
          phone_number: student.phone_number || "",
          emergency_contact_name: student.emergency_contact_name || "",
          emergency_contact_phone: student.emergency_contact_phone || "",
          address: student.address || ""
        });
        setShowModal(true);
};

    const openAdd = ()=>{
        setEditingStudent(null);
        setForm({});
        setShowModal(true)
    }

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            // Payload with all 11 fields from your screenshot
            const payload = {
                user_id: form.user_id,
                first_name: form.first_name,
                last_name: form.last_name,
                gender: form.gender,
                date_of_birth: form.date_of_birth,
                phone_number: form.phone_number,
                emergency_contact_name: form.emergency_contact_name,
                emergency_contact_phone: form.emergency_contact_phone,
                address: form.address,
            };
          
            if (editingStudent) {
                await api.put(`/students/${editingStudent.student_id}`, payload); // updateStudent
            } else {
                await api.post("/students", payload); // createStudent
            }
          
            setShowModal(false);
            setEditingStudent(null);
            setForm({
                user_id: "", first_name: "", last_name: "",
                gender: "", date_of_birth: "", phone_number: "",
                emergency_contact_name: "", emergency_contact_phone: "",
                address: ""
            });
            fetchStudent();
        } catch (err) {
            alert(err.response?.data?.message || "Failed to save student");
        } finally {
            setSaving(false);
        }
    };

    const filtered = students.filter(s => 
        s.first_name?.toLowerCase().includes(search.toLowerCase()) || s.email?.toLowerCase().includes(search.toLowerCase())
    )
    
    return (
        <>
            <button onClick={openAdd} className="bg-black mb-2 text-white px-4 py-2.5 rounded-xl flex items-center gap-2 hover:bg-zinc-800">
                <Plus className="w-4 h-4"/> Add student
            </button>

            <div className="bg-white px-4 py-2 rounded-2xl border mb-2 w-1/3 flex items-center gap-3">
                <Search className="w-5 h-5 text-gray-400"/>
                <input value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Search by name or email..." className="flex-1 outline-none text-sm" />
            </div>

            <div className="bg-white rounded-2xl border overflow-hidden">
                {loading ? (<div className="p-20 flex justify-center"><Loader2 className="animate-spin w-8 h-8"/></div>) 
                : (
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 taxt-gray-500 text-left">
                            <tr>
                                <th className="px-6 py-3 font-medium">Name</th>
                                <th className="px-6 py-3 font-medium">Phone</th>
                                <th className="px-6 py-3 font-medium">Address</th>
                                <th className="px-6 py-3 font-medium">Reg. No</th>
                                <th className="px-6 py-3 font-medium text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((s) => (
                                <tr key={s.student_id}>
                                    <td className="px-6 py-3 font-medium">{s.first_name +" " +s.last_name}</td>
                                    <td className="px-6 py-3 text-gray-600">{s.phone_number}</td>
                                    <td className="px-6 py-3">{s.address}</td>
                                    <td className="px-6 py-3">{s.admission_number}</td>
                                    <td className="px-6 py-3">
                                        <div className="flex justify-end gap-1">
                                            <button onClick={()=>handleView(s.student_id)} className="p-2 hover:bg-gray-100 rounded-lg"><Eye className="w-4 h-4"/></button>
                                            <button onClick={()=>openEdit(s)} className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg"><Edit2 className="w-4 h-4"/></button>
                                            <button onClick={()=>handDelete(s.student_id)} className="p-2 hover:bg-red-50 text-red-600 rounded-lg"><Trash2 className="w-4 h-4"/></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                )}
            </div>

            {showModal && <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl w-full max-w-md p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-lg">{editingStudent ? "Updatestudent" : "Create Student"}</h3>
                        <button onClick={()=>setShowModal(false)} className="p-1 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5"/></button>
                    </div>

                    <form onSubmit={handleSave} className="space-y-3 max-h-[80vh] overflow-y-auto pr-1">
                        <input value={student} onChange={e=>setStudent(e.target.value)} placeholder="Search student..." className="w-full border rounded-xl px-4 py-2.5 outline-none focus:border-black"/>
                        {student && <div className="w-full px-4 pb-2.5 mt-0 outline-none bg-white">
                            {users.filter(s=>s.username.toLowerCase().includes(student.toLowerCase()) && s.role_name === "Student").map(s=>
                            <p className="border-b-1 pl-2 hover:bg-gray-800 rounded-xl hover:text-white hover:p-2" key={s.user_id} onClick={()=>{setForm({...form, user_id:s.user_id, first_name:s.username.split(" ")[0], last_name:s.username.split(" ")[1]}); setStudent(s.username +" "+s.user_id)}} >{s.username}</p>)}
                        </div>}
                        
                                
                        <div className="grid grid-cols-2 gap-3">
                            <select value={form.gender} onChange={e=>setForm({...form, gender:e.target.value})} className="border rounded-xl px-4 py-2.5 outline-none focus:border-black">
                                <option value="">Select Gender</option>
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                                <option value="other">Other</option>
                            </select>
                            <input type="date" value={form.date_of_birth} onChange={e=>setForm({...form, date_of_birth:e.target.value})} className="border rounded-xl px-4 py-2.5 outline-none focus:border-black" />
                        </div>
                                
                        <input value={form.phone_number} onChange={e=>setForm({...form, phone_number:e.target.value})} placeholder="Phone e.g. 0701530507" className="w-full border rounded-xl px-4 py-2.5 outline-none focus:border-black" />
                        <input value={form.emergency_contact_name} onChange={e=>setForm({...form, emergency_contact_name:e.target.value})} placeholder="Emergency Contact Name" className="w-full border rounded-xl px-4 py-2.5 outline-none focus:border-black" />
                        <input value={form.emergency_contact_phone} onChange={e=>setForm({...form, emergency_contact_phone:e.target.value})} placeholder="Emergency Phone" className="w-full border rounded-xl px-4 py-2.5 outline-none focus:border-black" />
                        <input value={form.address} onChange={e=>setForm({...form, address:e.target.value})} placeholder="Address" className="w-full border rounded-xl px-4 py-2.5 outline-none focus:border-black" />

                        <button disabled={saving} type="submit" className="w-full bg-black text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2">
                            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                            {editingStudent ? "Update Student" : "Create Student"}
                        </button>
                    </form>
                </div>
            </div>}

            {veiwingStudent && <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl w-full max-w-md p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold">Student Details</h3>
                        <button onClick={()=>setVeiwingStudent(null)} className="p-1 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5"/></button>
                    </div>
                    <div className="space-y-3 text-sm">
                        <p><span className="text-gray-500">Name:    </span>{veiwingStudent.first_name +" " +veiwingStudent.last_name}</p>
                        <p><span className="text-gray-500">Emergency Contact:   </span>{veiwingStudent.emergency_contact_name} - {veiwingStudent.emergency_contact_phone}</p>
                        <p><span className="text-gray-500">Phone:   </span>{veiwingStudent.phone_number}</p>
                        <p><span className="text-gray-500">Address: </span>{veiwingStudent.address}</p>
                        <p><span className="text-gray-500">Number:  </span>{veiwingStudent.admission_number}</p>
                        <p><span className="text-gray-500">Date Of birth: </span>{veiwingStudent.date_of_birth.split("T")[0]}</p>
                        <p><span className="text-gray-500">Gender: </span>{veiwingStudent.gender}</p>
                    </div>
                </div>
            </div>}

        </>
    );
}

//user_id, admission_number, first_name, last_name, gender, date_of_birth, phone_number, emergency_contact_name, emergency_contact_phone, address, qr_code_token