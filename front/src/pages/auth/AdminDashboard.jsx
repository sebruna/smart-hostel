import { useEffect, useState } from "react";
import { BedDouble, Building2, House, LayoutDashboard, Locate, User, Users, Wallet } from "lucide-react";
import StatCard from "../../components/common/Statcard";
import api from "../../api/api";


export default function AdminDashboard() {
    
    const [students, setStudents] = useState([]);
    const [studentFees, setStudentFees] = useState([]);
    const [blocks, setBlocks] = useState([]);
    const [rooms, setRooms] = useState([]);

    const fetchStudent = async () => {
        try {
            const [bRes, rRes, sRes, sfRes] = await Promise.all([
                api.get("/rooms/blocks"), // getBlocks
                api.get("/rooms"), // getRooms
                api.get('/students'),
                api.get("/finance/student-fees"),
            ]);
            setBlocks(bRes.data.data);
            setRooms(rRes.data.data);
            setStudents(sRes.data.data);
            setStudentFees(sfRes.data.data);
        } catch (error) {
            console.log(error.message);
        }
        
    } 
    const total = studentFees.reduce((sum, sf)=> Number(sum) + Number(sf.paid_amount), 0);
    
    useEffect(()=>{ fetchStudent(); },[])

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-col-2 lg:grid-cols-4 gap-4">
                < StatCard title="Total Hostels" value={blocks.length}  icon={Building2} trend="+2 this month" color="bg-blue-100 text-blue-600"/>
                < StatCard title="Total Rooms" value={rooms.length}  icon={BedDouble}  color="bg-purple-100 text-purple-600"/>
                < StatCard title="Total Students" value={students.length}  icon={User} trend="+2 this month" color="bg-orange-100 text-orange-600"/>
                < StatCard title="Total Revenue" value={total}  icon={Wallet} trend="+2 this month" color="bg-green-100 text-green-600"/>
            </div>
        </div>
    );
}