// src/context/AuthContext.jsx
import { createContext, useState, useContext, useEffect } from 'react';
import api from '../api/api';
import { Outlet, Navigate } from 'react-router-dom';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    
    const [students, setStudents] = useState([])

    const fetchStudent = async () => {
        try {
            const res =  await api.get('/students');
            const data = await res.data.data;
            setStudents(data);
        } catch (error) {
            console.log(error.message);
        }
        
    } 
    
    useEffect(()=>{ fetchStudent(); },[])

    const [user, setUser] = useState(()=>{
        const saved = localStorage.getItem("user");
        return saved ? JSON.parse(saved) : null;
    });

    const [token, setToken] = useState(()=>{
        return localStorage.getItem("token")
    })

    const register = async (form) => {
        const { data } = await api.post("/auth/register", form);
        return data;
    }

    const login = (userData, tokenData)=>{
        localStorage.setItem("user", JSON.stringify(userData));
        localStorage.setItem("token", tokenData);
        setToken(tokenData);
        setUser(userData)
    }

    const logout = (userData, tokenData)=>{
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        setToken();
        setUser();
    }

    return (
        <AuthContext.Provider value={{user, token, login, logout, register, students, fetchStudent}}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = ()=> useContext(AuthContext);

export const Protector = () => {
    const {user} = useAuth();
    return user ? <Outlet/> : <Navigate to='login'/>
}