import React, { Children, useState } from 'react';
import { useNavigate, Link, useLocation, Outlet } from 'react-router-dom';
import { Bell, CreditCard, Hammer, House, LayoutDashboard, Locate, LogOut, Logs, Menu, PersonStanding, ProjectorIcon, QrCodeIcon, Radio, Users, Workflow } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const location = useLocation();
    const navigate = useNavigate();
    const {token, logout , user} = useAuth();

    const links = [
        {name: "Dashboard", icon: LayoutDashboard, path: "/", role:[1, 2]},
        {name: "Students", icon: Users, path: "/students", role:[1]},
        {name: "My QrCode", icon: QrCodeIcon, path: "/", role:[3]},
        {name: "Rooms", icon: House, path: "/hostel", role:[1, 2]},
        {name: "Finance", icon: CreditCard, path: "/finance", role:[1, 2]},
        {name: "Security", icon: ProjectorIcon, path: "/", role:[4]},
        {name: "Visitors", icon: PersonStanding, path: "/visitor", role:[4]},
        {name: "Support", icon: Hammer, path: "/support", role:['Maintenance', 2, 3]},
        {name: "Complaints", icon: Users, path: "/complaints", role:[2, 3]},
        {name: "Payments", icon: CreditCard, path: "/payments", role:[3]},
        {name: "Announcements", icon: Radio, path: "/annoucements", role:[5, 2, 3, 4]},
        {name: "Allocations", icon: Locate, path: "/allocate", role:[1, 2]},
        {name: "Roles", icon: Workflow, path: "/roles", role:[1]},
        {name: "User", icon: Users, path: "/users", role:[1]},
        {name: "Logs", icon: Logs, path: "/logs", role:[1]},
    ];

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const filtered = links.filter((l)=> l.role.includes(user.role_id));
    console.log(user);
    

    if(!token) return null;

    return (
        <div className='min-h-screen bg-gray-100 flex'>
            <aside className={`fixed lg:static z-30 w-64 w-0-md bg-black text-white flex flex-col transition-all ${sidebarOpen? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
                <div className='p-6 font-bold text-xl'>{user.role} Panel</div>
                    <nav className='flex-1 px-4 space-y-1'>
                        {
                            filtered.map((link)=>{
                                const active = location.pathname === link.path;
                                return(
                                    <Link
                                        key={link.name}
                                        to={link.path}
                                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition ${active ? "bg-white text-black" : "text-gray-400 hover:bg-zinc-800 hover:text-white"}`}
                                    ><link.icon className='w-5 h-5'/>{link.name}</Link>
                                );
                            })
                        }
                    </nav>
                    
                    <div className='p-4 border-t border-zinc-800'>
                        <button 
                            onClick={handleLogout}
                            className='w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:bg-red-500/10 hover:text-red-400 trasition'>
                            <LogOut className='w-5 h-5'/> Logout
                        </button>
                    </div>
            </aside>

            <div className='flex-1 flex flex-col min-h-screen'>
                <header className='h-16 bg-white border-b flex items-center justify-between px-4 lg:px-8 sticky top-0 z-20' >
                    <button onClick={()=> setSidebarOpen(true)} className='lg:hidden p-2'>
                        <Menu className='w-6 h-6'/>
                    </button>
                    <div className='flex-1 lg:flex-none'>
                        <h2 className='font-semibold capitalize'>{location.pathname.replace("/", "") || "Dashboard"}</h2>
                    </div>

                    <div className='flex items-center gap-4'>
                        <button className='p-2 bg-gray-100 rounded-full relative'>
                            <Bell className='w-5 h-5'/>
                            <span className='absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full'></span>
                        </button>

                        <div className='flex items-center gap-3'>
                            <div className='hidden sm:block text-right'>
                                <p>{user?.username || "Admin"}</p>
                                <p className='text-emerald-900 text-bold'>{user?.role || user?.email}</p>
                            </div>
                            <div className='w-9 h-9 bg-black rounded-full flex items-center justify-center text-white'>
                                <Users className='w-5 h-5'/>
                            </div>
                        </div>
                    </div>
                </header>
                <main className='flex-1 p-4 lg:p-8'>
                    <Outlet />
                </main>
            </div>
        </div>
    );
}