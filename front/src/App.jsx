import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import AdminDashboard from './pages/auth/AdminDashboard';
import Students from './components/common/Students';
import Maintanance from './components/common/Maintanance';
import AuditLogs from './components/common/AuditLogs';
import Announcements from './components/common/Announcements';
import Complaints from './components/common/Complaints';
import HostelStructure from './components/common/HostelStructure';
import GateScanner from './components/common/GateScanner';
import Visitors from './components/common/Visitors';
import Fees from './components/common/Fees';
import Allocations from './components/common/Allocations';
import Roles from './components/common/Roles';
import UserManagement from './components/common/User';
import { Protector, useAuth } from './context/AuthContext';
import Reciept from './components/common/Reciept';
import GetQrcode from './components/common/GetQrcode';

export default function App() {
    const {user} = useAuth();
    return (
        <Router>
            <div className="min-h-screen bg-green-50 text-gray-900 font-sans">
                <Routes>
                    {!user && (<>
                        <Route path="/register" element={<Register />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/" element={<Login />} />
                        <Route path="*" element={<Navigate to="/" />} />
                    </>)}
                    
                    <Route element={<Protector />} >
                        <Route path="/login" element={<Navigate to="/"/>} />
                        <Route path="/" element={<Navbar />}>
                            {user?.role_id === 1 && (<>
                                <Route path="/" element={<AdminDashboard />} />
                                <Route path="/students" element={<Students/>}/>
                                <Route path="/logs" element={<AuditLogs/>}/>
                                <Route path="/allocate" element={<Allocations/>}/>
                                <Route path="/roles" element={<Roles/>}/>
                                <Route path="/users" element={<UserManagement/>}/>
                                <Route path="/hostel" element={<HostelStructure />}/>
                                <Route path="/finance" element={<Fees />}/>
                                <Route path="*" element={<Navigate to="/" />}/>
                            </>)}

                            {user?.role_id === 2 && (<>
                                <Route path="/" element={<AdminDashboard />} />
                                <Route path="/students" element={<Students/>}/>
                                <Route path="/allocate" element={<Allocations/>}/>
                                <Route path="/users" element={<UserManagement/>}/>
                                <Route path="/hostel" element={<HostelStructure />}/>
                                <Route path="/finance" element={<Fees />}/>
                                <Route path="/annoucements" element={<Announcements/>}/>
                                <Route path="/complaints" element={<Complaints/>}/>
                                <Route path="*" element={<Navigate to="/" />}/>
                            </>)}

                            {user?.role === 'Maintanance' && (<>
                                <Route path="/" element={<Maintanance/>}/>
                                <Route path="/annoucements" element={<Announcements/>}/>
                                <Route path="/complaints" element={<Complaints/>}/>
                                <Route path="*" element={<Navigate to="/" />}/>
                            </>)}

                            {user?.role_id === 3 && (<>
                                <Route path="/support" element={<Maintanance/>}/>
                                <Route path="/annoucements" element={<Announcements/>}/>
                                <Route path="/complaints" element={<Complaints/>}/>
                                <Route path="/payments" element={<Reciept/>}/>
                                <Route path="/" element={<GetQrcode/>}/>
                                <Route path="*" element={<Navigate to="/" />}/>
                            </>)}
                            
                            {user?.role_id === 4 && (<>
                                <Route path="/" element={<GateScanner />}/>
                                <Route path="/visitor" element={<Visitors />}/>
                                <Route path="/annoucements" element={<Announcements/>}/>
                                <Route path="*" element={<Navigate to="/" />}/>
                            </>)}
                        </Route>
                    </Route>
                </Routes>
            </div>
        </Router>
    );
}

    /* 
        admin@smarthostel.ac.ug
        bakana@gmail.com
        johnpius@gmail.com
        iankasozi@gmail.com  
                                   */