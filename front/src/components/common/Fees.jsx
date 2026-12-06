import { useState, useEffect, useRef } from "react";
import { DollarSign, Plus, X, Loader2, Search, Receipt, CreditCard, UserPlus } from "lucide-react";
import api from "../../api/api";

export default function Fees() {
    const [activeTab, setActiveTab] = useState("structures");
    const [structures, setStructures] = useState([]);
    const [studentFees, setStudentFees] = useState([]);
    const [students, setStudents] = useState([]);
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);

    const [showStructureModal, setShowStructureModal] = useState(false);
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);

    // FIXED FORMS - using prev => pattern so it never shows empty
    const [structureForm, setStructureForm] = useState({ room_type: "", academic_term: "", amount: "", due_date: "" });
    const [assignForm, setAssignForm] = useState({ student_id: "", fee_structure_id: "" });
    const [paymentForm, setPaymentForm] = useState({ student_fee_id: "", amount_paid: "", payment_method: "", transaction_reference: Date.now() });
    const [filter, setFilter] = useState("");
    const [student, setStudent] = useState("");

    // getFeeStructures, getStudentFees, getPayments
    const fetchAll = async () => {
        setLoading(true);
        try {
            const [sRes, sfRes, pRes, stRes] = await Promise.all([
              api.get("/finance/structures"),
              api.get("/finance/student-fees"),
              api.get("/finance/payments"),
              api.get("/students")
            ]);
            setStructures(sRes.data?.data || sRes.data || []);
            setStudentFees(sfRes.data.data || sfRes.data || []);
            setStudents(stRes.data?.data || sfRes.data || []);
            setPayments(pRes.data.data || pRes.data || []);
        } finally { setLoading(false); }
    };
    useEffect(()=>{fetchAll()},[]);

    // createFeeStructure
    const handleCreateStructure = async (e) => {
        e.preventDefault();
        console.log("SENDING:", structureForm); // will now show data, not empty
        await api.post("/finance/structures", { ...structureForm, amount: Number(structureForm.amount) });
        setShowStructureModal(false);
        setStructureForm({ room_type: "", academic_term: "", amount: "", due_date: "" });
        fetchAll();
    };

    // assignFeeToStudent
    const handleAssign = async (e) => {
        e.preventDefault();
        console.log("ASSIGN:", assignForm);
        await api.post("/finance/student-fees", assignForm); // or POST /student-fees
        setShowAssignModal(false);
        setAssignForm({ student_id: "", fee_structure_id: "", due_date: "" });
        fetchAll();
    };

    // recordPayment
    const handleRecordPayment = async (e) => {
        e.preventDefault();
        await api.post("/finance/payments", { ...paymentForm, amount_paid: Number(paymentForm.amount_paid) });
        setShowPaymentModal(false);
        setPaymentForm({ student_fee_id: "", amount_paid: "", payment_method: "", transaction_reference: Date.now() });
        fetchAll();
    };

    const handleChange = (setter) => (e) => {
        const { name, value } = e.target;
        setter(prev => ({ ...prev, [name]: value })); // THIS FIXES EMPTY FORM
    };

    if (loading) return <div className="p-20 flex justify-center"><Loader2 className="animate-spin w-8 h-8"/></div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-xl font-bold flex items-center gap-2"><DollarSign /> Fee Management</h1>
                <div className="flex gap-2">
                    <button onClick={()=>setShowStructureModal(true)} className="bg-white border px-3 py-2 rounded-xl text-sm flex items-center gap-1"><Plus className="w-4 h-4"/> Structure</button>
                    <button onClick={()=>setShowAssignModal(true)} className="bg-black text-white px-3 py-2 rounded-xl text-sm flex items-center gap-1"><UserPlus className="w-4 h-4"/> Assign</button>
                    <button onClick={()=>setShowPaymentModal(true)} className="bg-green-600 text-white px-3 py-2 rounded-xl text-sm flex items-center gap-1"><CreditCard className="w-4 h-4"/> Pay</button>
                </div>
            </div>

            <div className="flex gap-2 bg-gray-100 p-1 rounded-xl w-fit">
                <button onClick={()=>setActiveTab("structures")} className={`px-4 py-2 rounded-lg text-sm ${activeTab==="structures"?'bg-white shadow border':'text-gray-500'}`}>Structures ({structures.length})</button>
                <button onClick={()=>setActiveTab("studentFees")} className={`px-4 py-2 rounded-lg text-sm ${activeTab==="studentFees"?'bg-white shadow border':'text-gray-500'}`}>Student Fees ({studentFees.length})</button>
                <button onClick={()=>setActiveTab("payments")} className={`px-4 py-2 rounded-lg text-sm ${activeTab==="payments"?'bg-white shadow border':'text-gray-500'}`}>Payments ({payments.length})</button>
            </div>

            <div className="bg-white rounded-2xl border p-4">
                <div className="relative mb-4 w-64"><Search className="w-4 h-4 absolute left-3 top-3 text-gray-400"/><input value={filter} onChange={e=>setFilter(e.target.value)} placeholder="Search..." className="pl-9 pr-3 py-2 border rounded-xl text-sm outline-none w-full"/></div>

                {activeTab==="structures" && <div className="grid grid-cols-1 md:grid-cols-3 gap-3">{structures.filter(s=>s.academic_term.toLowerCase().includes(filter.toLowerCase())).map(s=>(
                    <div key={s.fee_structure_id} className="border rounded-xl p-4"><p className="font-bold">{s.room_type}</p><p className="text-2xl font-bold mt-1">UGX {Number(s.amount).toLocaleString()}</p><p className="text-xs text-gray-500">{s.academic_term} • Sem {s.due_date.split('T')[0]}</p></div>
                ))}</div>}

                {activeTab==="studentFees" && <div className="overflow-auto"><table className="w-full text-sm"><thead className="text-xs text-gray-500"><tr><th className="text-left py-2">Student</th><th>Fee</th><th>Total</th><th>Paid</th><th>Balance</th><th>Status</th><th>Action</th></tr></thead><tbody>{studentFees.map(sf=>{
                    const total = sf.total_amount || 0; const paid = sf.paid_amount || 0; const bal = sf.balance;
                    return <tr key={sf.student_fee_id} className="border-t"><td className="py-2.5 font-medium">{sf.student_name}<span className="text-xs text-gray-400 block">{sf.admission_number || sf.student_id}</span></td><td className="text-xs text-center">{sf.room_type}</td><td className="text-center">{total.toLocaleString()}</td><td className="text-green-600 text-center">{paid.toLocaleString()}</td><td className={`${bal>0?'text-red-600 font-bold':'text-gray-400'} text-center`}>{bal.toLocaleString()}</td><td className="text-center"><span className={`text-xs px-2 py-1 rounded-full ${bal<=0?'bg-green-100 text-green-700':'bg-red-100 text-red-700'}`}>{sf.status}</span></td><td className="text-center"><button onClick={()=>{setPaymentForm({student_fee_id: sf.student_fee_id, amount_paid: paid, payment_method: "cash", transaction_reference: Date.now()}); setShowPaymentModal(true)}} className="text-xs bg-black text-white px-2 py-1 rounded-lg">Pay</button></td></tr>
                })}</tbody></table></div>}

                {activeTab==="payments" && <div className="overflow-auto"><table className="w-full text-sm"><thead className="text-xs text-gray-500"><tr><th className="text-left py-2">Student</th><th>Amount</th><th>Method</th><th>Date</th></tr></thead><tbody>{payments.map(p=>(
                    <tr key={p.payment_id} className="border-t"><td className="py-2.5">{p.student_name}</td><td className="font-bold text-center">UGX {Number(p.amount_paid).toLocaleString()}</td><td className="text-center"><span className="text-xs bg-gray-100 px-2 py-1 rounded-full">{p.payment_method}</span></td><td className="text-xs text-gray-500 text-center">{new Date(p.paid_at).toLocaleString()}</td></tr>
                ))}</tbody></table></div>}
            </div>
            
            {showStructureModal && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"><div className="bg-white rounded-2xl w-full max-w-sm p-6"><div className="flex justify-between mb-4"><h3 className="font-bold">New Fee Structure</h3><button onClick={()=>setShowStructureModal(false)}><X className="w-5 h-5"/></button></div>
                <form onSubmit={handleCreateStructure} className="space-y-3">
                    <select required name="room_type" onChange={handleChange(setStructureForm)} placeholder="Hostel Fee 2024/25" className="w-full border rounded-xl px-4 py-2.5 outline-none">
                        <option value="">Select an option</option>
                        <option value="Single">Single</option>
                        <option value="Double">Double</option>
                        <option value="Triple">Triple</option>
                        <option value="Quad">Quad</option>
                    </select>
                    <input required type="number" name="amount" value={structureForm.amount} onChange={handleChange(setStructureForm)} placeholder="Amount" className="w-full border rounded-xl px-4 py-2.5 outline-none"/>
                    <div className="grid grid-cols-2 gap-2"><input name="academic_term" value={structureForm.academic_term} onChange={handleChange(setStructureForm)} placeholder="ACADEMIC TERM" className="w-full border rounded-xl px-4 py-2.5 outline-none"/><input name="due_date" type="date" value={structureForm.due_date} onChange={handleChange(setStructureForm)} placeholder="Sem 1" className="w-full border rounded-xl px-4 py-2.5 outline-none"/></div>
                    <button className="w-full bg-black text-white py-2.5 rounded-xl">Create</button>
                </form></div>
            </div>)}

            {showAssignModal && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"><div className="bg-white rounded-2xl w-full max-w-sm p-6"><div className="flex justify-between mb-4"><h3 className="font-bold">Assign Fee</h3><button onClick={()=>setShowAssignModal(false)}><X className="w-5 h-5"/></button></div>
                <form onSubmit={handleAssign} className="space-y-3">
                    <input value={student} onChange={e=>setStudent(e.target.value)} placeholder="Search student..." className="w-full border mb-0 rounded-xl px-4 py-2.5 outline-none"/>
                    {student && <div className="w-full px-4 pb-2.5 mt-0 outline-none bg-white">
                        {students.filter(s=>s.first_name.toLowerCase().includes(student.toLowerCase()) || 
                        s.last_name.toLowerCase().includes(student.toLowerCase())).map(s=>
                        <p className="border-b-1 pl-2 rounded-xl hover:bg-gray-800 hover:text-white hover:p-2" key={s.student_id} onClick={()=>{setAssignForm({...assignForm, student_id:s.student_id}); setStudent(s.first_name +" " +s.last_name)}} >{s.first_name} {s.last_name}</p>)}
                    </div>}
                    <select required name="fee_structure_id" value={assignForm.fee_structure_id} onChange={handleChange(setAssignForm)} className="w-full border mt-4 rounded-xl px-4 py-2.5 outline-none"><option value="">Select Structure</option>{structures.map(s=><option key={s.fee_structure_id} value={s.fee_structure_id}>{s.room_type} - {s.amount}</option>)}</select>
                    <button className="w-full bg-black text-white py-2.5 rounded-xl">Assign</button>
                </form></div>
            </div>)}

            {showPaymentModal && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"><div className="bg-white rounded-2xl w-full max-w-sm p-6"><div className="flex justify-between mb-4"><h3 className="font-bold flex items-center gap-2"><Receipt className="w-4 h-4"/> Record Payment</h3><button onClick={()=>setShowPaymentModal(false)}><X className="w-5 h-5"/></button></div>
                <form onSubmit={handleRecordPayment} className="space-y-3">
                    <input value={student} onChange={e=>setStudent(e.target.value)} placeholder="Search student..." className="pl-9 pr-3 py-2 border mb-0 rounded-xl text-sm outline-none w-full"/>
                    {student && <div className="w-full px-4 pb-2.5 mt-0 outline-none bg-white">
                        {studentFees.filter(s=>s.student_name.toLowerCase().includes(student.toLowerCase())).map(s=>
                        <p className="border-b-1 pl-2 rounded-xl hover:bg-gray-800 hover:text-white hover:p-2" key={s.student_id} onClick={()=>{setPaymentForm({...paymentForm, student_fee_id:s.student_fee_id}); setStudent(s.student_name)}} >{s.student_name}</p>)}
                    </div>}
                    <input required type="number" name="amount_paid" value={paymentForm.amount_paid} onChange={handleChange(setPaymentForm)} placeholder="Amount" className="w-full mt-4 border rounded-xl px-4 py-2.5 outline-none"/>
                    <select name="payment_method" value={paymentForm.payment_method} onChange={handleChange(setPaymentForm)} className="w-full border rounded-xl px-4 py-2.5 outline-none"><option value="Cash">Cash</option><option value="Credit Card">Credit Card</option><option value="Mobile Money">Mobile Money</option><option value="Bank Transfer">Bank</option></select>
                    <button className="w-full bg-green-600 text-white py-2.5 rounded-xl">Confirm</button>
                </form></div>
            </div>)}
        </div>
    );
}