import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, LogOut, LayoutDashboard, Lock, Unlock, History, Menu, X } from 'lucide-react';

export const Layout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path: string) => location.pathname === path;
    
    const linkClass = (path: string) => `flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-300 border ${
        isActive(path) 
            ? 'bg-teal-500/10 text-teal-400 border-teal-500/30 font-bold shadow-[0_0_20px_rgba(13,148,136,0.15)]' 
            : 'hover:bg-white/5 text-slate-400 hover:text-slate-200 border-transparent'
    }`;

    const navigationLinks = (
        <nav className="space-y-2">
            <Link to="/" className={linkClass('/')} onClick={() => setSidebarOpen(false)}>
                <LayoutDashboard className="w-5 h-5" /> Dashboard
            </Link>
            {user?.role === 'Pengirim' && (
                <Link to="/encode" className={linkClass('/encode')} onClick={() => setSidebarOpen(false)}>
                    <Lock className="w-5 h-5" /> Encode Record
                </Link>
            )}
            {user?.role === 'Penerima' && (
                <Link to="/decode" className={linkClass('/decode')} onClick={() => setSidebarOpen(false)}>
                    <Unlock className="w-5 h-5" /> Decode Record
                </Link>
            )}
            <Link to="/history" className={linkClass('/history')} onClick={() => setSidebarOpen(false)}>
                <History className="w-5 h-5" /> Transfer History
            </Link>
        </nav>
    );

    return (
        <div className="flex h-screen bg-[#090d16] text-[#e2e8f0] font-sans overflow-hidden relative">
            {/* Ambient background glows */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-teal-500/5 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-0 left-64 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none" />

            {/* Desktop Sidebar */}
            <aside className="hidden md:flex w-64 bg-[#0c1222]/90 border-r border-white/5 flex-col z-20 backdrop-blur-xl">
                <div className="p-6 flex items-center gap-3 border-b border-white/5">
                    <div className="p-2 rounded-xl bg-teal-500/10 border border-teal-500/30 shadow-md">
                        <ShieldCheck className="w-6 h-6 text-teal-400" />
                    </div>
                    <div>
                        <h1 className="text-lg font-extrabold text-white tracking-tight bg-gradient-to-r from-teal-400 to-indigo-400 bg-clip-text text-transparent">SecureMed</h1>
                        <span className="text-[10px] text-slate-500 font-bold tracking-wider uppercase">Transfer Hub</span>
                    </div>
                </div>
                
                <div className="p-4 flex-1">
                    <div className="mb-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest px-2">Navigation</div>
                    {navigationLinks}
                </div>
                
                <div className="p-4 border-t border-white/5 bg-[#0e1628]/60">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500/20 to-indigo-500/20 border border-white/10 text-teal-300 flex items-center justify-center font-bold shadow-md">
                                {user?.username.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <p className="text-sm font-bold text-white leading-tight">{user?.username}</p>
                                <p className="text-xs text-slate-400 font-medium">{user?.role}</p>
                            </div>
                        </div>
                        <button onClick={handleLogout} 
                                className="p-2.5 text-slate-400 hover:text-red-400 rounded-xl hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all duration-300 cursor-pointer" 
                                title="Logout">
                            <LogOut className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </aside>

            {/* Mobile Sidebar Overlay Drawer */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-30 flex md:hidden">
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
                    <aside className="relative flex flex-col w-64 max-w-xs bg-[#0c1222] border-r border-white/5 p-6 animate-in slide-in-from-left duration-300">
                        <div className="flex items-center justify-between pb-6 border-b border-white/5 mb-6">
                            <div className="flex items-center gap-2">
                                <ShieldCheck className="w-7 h-7 text-teal-400" />
                                <span className="font-extrabold text-white">SecureMed</span>
                            </div>
                            <button onClick={() => setSidebarOpen(false)} className="p-2 rounded-lg text-slate-400 hover:bg-white/5">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="flex-1">
                            {navigationLinks}
                        </div>
                        <div className="pt-6 border-t border-white/5 mt-auto flex items-center justify-between">
                            <div>
                                <p className="text-sm font-bold text-white">{user?.username}</p>
                                <p className="text-xs text-slate-400">{user?.role}</p>
                            </div>
                            <button onClick={handleLogout} className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-lg">
                                <LogOut className="w-5 h-5" />
                            </button>
                        </div>
                    </aside>
                </div>
            )}

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col h-full overflow-hidden">
                {/* Mobile Top Bar */}
                <header className="flex md:hidden items-center justify-between px-6 py-4 bg-[#0c1222]/90 border-b border-white/5 backdrop-blur-xl relative z-10">
                    <div className="flex items-center gap-2">
                        <ShieldCheck className="w-7 h-7 text-teal-400" />
                        <span className="font-extrabold text-white">SecureMed</span>
                    </div>
                    <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg text-slate-400 hover:bg-white/5">
                        <Menu className="w-6 h-6" />
                    </button>
                </header>

                <main className="flex-1 overflow-auto p-4 sm:p-8 relative grid-bg z-0">
                    <div className="max-w-5xl mx-auto relative z-10 pb-12">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};
