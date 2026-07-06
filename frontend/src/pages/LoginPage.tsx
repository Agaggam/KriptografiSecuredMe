import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { ShieldCheck, Activity, Key, User, Landmark } from 'lucide-react';

export const LoginPage = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('Pengirim');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        
        try {
            if (isLogin) {
                const formData = new URLSearchParams();
                formData.append('username', username);
                formData.append('password', password);
                
                const res = await fetch('http://localhost:8000/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: formData
                });
                if (!res.ok) throw new Error('Invalid credentials');
                const data = await res.json();
                login({ username: data.username, role: data.role, token: data.access_token });
                navigate('/');
            } else {
                await api.post('/auth/register', { username, password, role });
                setIsLogin(true);
                setError('Registration successful. Please login.');
            }
        } catch (err: any) {
            setError(err.message || 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#090d16] grid-bg flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
            {/* Ambient background glows */}
            <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-teal-500/10 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
            
            <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
                <div className="flex justify-center">
                    <div className="relative p-4 rounded-3xl bg-slate-900/80 border border-teal-500/30 shadow-lg shadow-teal-500/10 animate-pulse">
                        <ShieldCheck className="w-12 h-12 text-teal-400" />
                    </div>
                </div>
                <h2 className="mt-6 text-center text-4xl font-extrabold text-white tracking-tight bg-gradient-to-r from-teal-400 to-indigo-400 bg-clip-text text-transparent">
                    SecureMed Transfer
                </h2>
                <p className="mt-2 text-center text-sm text-slate-400 font-medium">
                    Securely exchange medical records using AES-256 and Steganography
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4">
                <div className="glass-card py-8 px-6 sm:px-10 sm:rounded-2xl border border-white/5 shadow-2xl relative">
                    <div className="flex mb-6 border-b border-white/10">
                        <button 
                            type="button"
                            className={`flex-1 pb-3 font-bold text-sm transition-colors relative ${isLogin ? 'text-teal-400' : 'text-slate-400 hover:text-slate-200'}`}
                            onClick={() => {setIsLogin(true); setError('');}}
                        >
                            Login
                            {isLogin && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-teal-400 shadow-glow" />}
                        </button>
                        <button 
                            type="button"
                            className={`flex-1 pb-3 font-bold text-sm transition-colors relative ${!isLogin ? 'text-teal-400' : 'text-slate-400 hover:text-slate-200'}`}
                            onClick={() => {setIsLogin(false); setError('');}}
                        >
                            Register
                            {!isLogin && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-teal-400 shadow-glow" />}
                        </button>
                    </div>
                    
                    {error && (
                        <div className={`p-4 rounded-xl mb-6 text-sm font-semibold border ${error.includes('successful') ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                            {error}
                        </div>
                    )}

                    <form className="space-y-5" onSubmit={handleSubmit}>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Username</label>
                            <div className="relative rounded-lg shadow-sm">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <User className="h-5 w-5 text-slate-500" />
                                </div>
                                <input type="text" required value={username} onChange={e => setUsername(e.target.value)}
                                    className="block w-full pl-10 pr-3 py-2.5 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 sm:text-sm bg-slate-905"
                                    placeholder="Enter username" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Password</label>
                            <div className="relative rounded-lg shadow-sm">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Key className="h-5 w-5 text-slate-500" />
                                </div>
                                <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
                                    className="block w-full pl-10 pr-3 py-2.5 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 sm:text-sm bg-slate-905"
                                    placeholder="••••••••" />
                            </div>
                        </div>
                        
                        {!isLogin && (
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Role</label>
                                <div className="relative rounded-lg shadow-sm">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Landmark className="h-5 w-5 text-slate-500" />
                                    </div>
                                    <select value={role} onChange={e => setRole(e.target.value)}
                                        className="block w-full pl-10 pr-3 py-2.5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 sm:text-sm bg-slate-905">
                                        <option value="Pengirim">Pengirim (Sender)</option>
                                        <option value="Penerima">Penerima (Recipient)</option>
                                    </select>
                                </div>
                            </div>
                        )}

                        <div className="pt-2">
                            <button type="submit" disabled={loading}
                                className="w-full flex justify-center items-center py-2.5 px-4 border border-transparent rounded-lg shadow-lg text-sm font-bold text-white bg-teal-600 hover:bg-teal-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:opacity-70 transition-all active:scale-[0.98] cursor-pointer">
                                {loading ? <Activity className="w-5 h-5 animate-spin" /> : (isLogin ? 'Sign in' : 'Create account')}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};
