import { useState, useEffect } from "react";
import { FileClock, Search, Loader2 } from "lucide-react";
import api from "../../api/api";

export default function AuditLogs() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    useEffect(()=>{
        const fetchLogs = async () => {
            setLoading(true);
            const { data } = await api.get("support/audit-logs"); // getAuditLogs
            setLogs(data.data || data || []);
            setLoading(false);
        };
        fetchLogs();
    },[]);

    const filtered = logs.filter(l =>
        l.user_name?.toLowerCase().includes(search.toLowerCase()) ||
        l.performed_at?.toString().includes(search)
    );
    
    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-zinc-800 rounded-xl flex items-center justify-center"><FileClock className="w-5 h-5 text-white"/></div>
                <h1 className="text-xl font-bold">Audit Logs</h1>
            </div>

            <div className="bg-white p-4 rounded-2xl border flex items-center gap-3">
                <Search className="w-5 h-5 text-gray-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by action or user..." className="flex-1 outline-none text-sm"/>
            </div>

            <div className="bg-white rounded-2xl border overflow-hidden">
                {loading ? <Loader2 className="animate-spin m-20 mx-auto"/> : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 text-gray-500 text-left"><tr><th className="px-6 py-3">Time</th><th className="px-6 py-3">User</th><th className="px-6 py-3">Action</th><th className="px-6 py-3">Details</th></tr></thead>
                            <tbody>{filtered.map(log=> <tr key={log.audit_id} className="border-t"><td className="px-6 py-3 text-xs text-gray-500">{new Date(log.performed_at).toLocaleString()}</td><td className="px-6 py-3">{log.user_name || "unKnown"}</td><td className="px-6 py-3 font-medium">{log.action}</td><td className="px-6 py-3 text-gray-600">{log.table_affected}</td></tr>)}</tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}