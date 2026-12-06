import React, { useState } from 'react';
import { LogIn, Lock, Mail, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Login() {

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showpassword, setShowpassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setErrror] = useState('');

    const {login} = useAuth();
    const navigate = useNavigate()

    const handleLogin = async (e) => {
        e.preventDefault();
        setErrror('');
        setLoading(true);

        try {
            const res = await fetch('https://smart-hostel-frg5.onrender.com/api/users/login',{
                method: "POST",
                headers: {"Content-Type": "application/json",},
                body: JSON.stringify({email, password}),
            });
            
            const data = await res.json();

            if (!res.ok){
                throw new Error(data.message || "Login failed")
            }
            
            login(data.data, data.token);
            navigate("/")
            alert("Login successful!");
        } catch (error) {
            setErrror(error.message)
        } finally{
            setLoading(false)
        }
    }
    
    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-white rounded-2xl shadow-lg p-8">
                <div className='text-center mb-8'>
                    <div className='w-12 h-12 bg-black rounded-xl flex items-center justify-center mx-auto mb-3'>
                        <LogIn className='text-white w-6 h-6' />
                    </div>
                    <h1 className='text-2xl font-bold'>Hello you welcome</h1>
                    {error ? (
                        <div className='bg-red-50 text-red-600 text-sm p-3 rounded-xl mb-4'>{error}</div>
                    ): <p className='text-gray-500 text-sm mt-1'>Login to your account</p>}
                    
                </div>

                <form onSubmit={handleLogin} className='space-y-5'>
                    <div >
                        <label className='text-sm font-medium'>Email</label>
                        <div className='relative mt-1.5'>
                            <Mail className='absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400'/>
                            <input
                                type="email"
                                value={email}
                                placeholder='nakiddesmart@hostel.com'
                                onChange={(e)=> setEmail(e.target.value) }
                                className='w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-black focus:ring-2 focus:ring-black/10 outline-none transtion'
                             />
                        </div>
                    </div>

                    <div>
                        <label  className='text-sm font-medium'>Password</label>
                        <div className='relative mt-1.5'>
                            <Lock className='absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400'/>
                            <input
                                type={showpassword? "text": "password"}
                                value={password}
                                placeholder='..........'
                                onChange={(e)=> setPassword(e.target.value)}
                                className='w-full pl-11 pr-11 py-2.5 rounded-xl border border-gray-200 focus:border-black focus:ring-2 focus:ring-black/10 outline-none transtion'
                             />
                             <button 
                                type='button'
                                onClick={()=>setShowpassword(!showpassword)}
                                className='absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 hover:text-black'
                             >{showpassword?<EyeOff className='w-5 h-5'/>:<Eye className='w-5 h-5'/>}</button>
                        </div>
                    </div>
                    
                    <button type='submit'
                            disabled={loading}
                            className='w-full bg-black text-white py-2.5 rounded-xl font-medium hover:bg-zinc-800 transtion flex items-center justify-center gap-2' >
                            {loading ? <Loader2  className='w-4 h-4 animate-spin'/> : <LogIn className='w-4 h-4' />} {loading? "Logging in..." : "Login"}
                    </button>

                </form>

                <p className='text-center text-sm text-gray-500 mt-6'>Forgot Password ? <span className='text-black font-medium cursor-pointer'>Reset</span></p>

            </div>
        </div>
    );
}