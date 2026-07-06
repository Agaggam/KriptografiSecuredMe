import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Activity, CheckCircle, XCircle, HardDrive, FileImage, Layers, Zap, RefreshCw, Radio } from 'lucide-react';
import { Link } from 'react-router-dom';

export const DashboardPage = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState<any>(null);
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [lastSync, setLastSync] = useState<string>('');

    useEffect(() => {
        if (!user) return;

        const fetchData = () => {
            Promise.all([
                api.get('/dashboard/stats', user.token),
                api.get('/history', user.token)
            ]).then(([statsData, historyData]) => {
                setStats(statsData);
                setHistory(historyData);
                setLastSync(new Date().toLocaleTimeString());
                setLoading(false);
            }).catch(console.error);
        };

        // Initial load
        fetchData();

        // Set up real-time polling (every 3 seconds)
        const interval = setInterval(fetchData, 3000);

        return () => clearInterval(interval);
    }, [user]);

    if (loading || !stats) return (
        <div className="flex h-96 items-center justify-center">
            <Activity className="w-8 h-8 text-teal-400 animate-spin" />
        </div>
    );

    // Filter points for chart
    const chartPoints = user?.role === 'Pengirim'
        ? history.filter(h => h.action_type === 'Encode' && h.status === 'Success').slice(0, 7).reverse()
        : history.filter(h => h.action_type === 'Decode' && h.status === 'Success').slice(0, 7).reverse();

    const hasRealData = chartPoints.length >= 2;
    const defaultData = user?.role === 'Pengirim'
        ? [{ id: 1, psnr: 48.2 }, { id: 2, psnr: 52.4 }, { id: 3, psnr: 45.1 }, { id: 4, psnr: 58.7 }, { id: 5, psnr: 51.3 }]
        : [{ id: 1, data_size: 450 }, { id: 2, data_size: 1200 }, { id: 3, data_size: 800 }, { id: 4, data_size: 2100 }, { id: 5, data_size: 1600 }];
    
    const displayPoints = hasRealData ? chartPoints : defaultData;

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Upper Section */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-4xl font-extrabold text-white tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                        Dashboard Overview
                    </h1>
                    <div className="flex items-center gap-2.5 mt-2">
                        <span className="relative flex h-2.5 w-2.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                        </span>
                        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">
                            Live Node Sync: <span className="text-emerald-400 font-mono">{lastSync}</span>
                        </p>
                    </div>
                </div>
                
                <Link to={user?.role === 'Pengirim' ? '/encode' : '/decode'} 
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-teal-600 hover:bg-teal-500 shadow-lg shadow-teal-500/20 hover:shadow-teal-500/30 transition-all duration-300 active:scale-95 cursor-pointer">
                    {user?.role === 'Pengirim' ? (
                        <>
                            <Zap className="w-4 h-4 animate-bounce" /> Encode Record
                        </>
                    ) : (
                        <>
                            <RefreshCw className="w-4 h-4 animate-spin-slow" /> Decode Record
                        </>
                    )}
                </Link>
            </div>

            {/* Metrics cards grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                    icon={<Activity className="text-teal-400 w-6 h-6 animate-pulse" />} 
                    title="Total Transfers" 
                    value={stats.total_transfers} 
                    glowColor="rgba(20, 184, 166, 0.1)"
                />
                <StatCard 
                    icon={<CheckCircle className="text-emerald-400 w-6 h-6" />} 
                    title="Successful" 
                    value={stats.successful_transfers} 
                    glowColor="rgba(16, 185, 129, 0.1)"
                />
                <StatCard 
                    icon={<XCircle className="text-rose-400 w-6 h-6" />} 
                    title="Failed" 
                    value={stats.failed_transfers} 
                    glowColor="rgba(244, 63, 94, 0.1)"
                />
                <StatCard 
                    icon={<HardDrive className="text-indigo-400 w-6 h-6 animate-pulse" />} 
                    title="Avg Payload" 
                    value={`${Math.round(stats.avg_data_size)} B`} 
                    glowColor="rgba(99, 102, 241, 0.1)"
                />
            </div>

            {/* Main Interactive Panel */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12">
                {/* Chart Column */}
                <div className="lg:col-span-8 glass-card p-6 rounded-2xl border border-white/5 shadow-2xl relative overflow-hidden">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h3 className="text-lg font-bold text-white">
                                {user?.role === 'Pengirim' ? 'Steganography Quality Trend' : 'Data Throughput Trend'}
                            </h3>
                            <p className="text-xs text-slate-500 font-medium">
                                {hasRealData ? 'Live database feed' : 'Demo data (Perform transfers to view live metrics)'}
                            </p>
                        </div>
                        <span className="text-[10px] bg-white/5 border border-white/10 px-2.5 py-1 rounded-lg text-slate-400 font-bold uppercase tracking-wider">
                            {user?.role === 'Pengirim' ? 'PSNR (dB)' : 'Payload (Bytes)'}
                        </span>
                    </div>

                    {/* SVG Line / Area Chart */}
                    <div className="w-full h-48 relative mt-4">
                        <SvgChart points={displayPoints} mode={user?.role === 'Pengirim' ? 'psnr' : 'size'} />
                    </div>
                </div>

                {/* Info / Quick Actions Column */}
                <div className="lg:col-span-4 space-y-6">
                    {/* Security protocols audit checklist */}
                    <div className="glass-card p-6 rounded-2xl border border-white/5 shadow-2xl">
                        <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                            <Layers className="w-5 h-5 text-teal-400" /> Active Protocols
                        </h3>
                        <div className="space-y-4">
                            <ProtocolItem title="AES-256-GCM Mode" desc="Military-grade authenticated encryption standard." active={true} />
                            <ProtocolItem title="PBKDF2 Key Derivation" desc="100,000 iterations to resist brute-force." active={true} />
                            <ProtocolItem title="LSB Steganography" desc="Data hidden in PNG least significant bits." active={true} />
                            <ProtocolItem title="No Persistent Files" desc="Zero storage of images on the server disc." active={true} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ icon, title, value, glowColor }: { icon: React.ReactNode, title: string, value: string | number, glowColor: string }) => (
    <div className="glass-card glass-card-interactive p-6 rounded-2xl flex items-center gap-5 border border-white/5" style={{ boxShadow: `0 4px 30px ${glowColor}` }}>
        <div className="p-3 bg-white/5 rounded-xl border border-white/10">
            {icon}
        </div>
        <div>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{title}</p>
            <p className="text-3xl font-extrabold text-white mt-1.5">{value}</p>
        </div>
    </div>
);

const ProtocolItem = ({ title, desc, active }: { title: string, desc: string, active: boolean }) => (
    <div className="flex gap-3">
        <div className="mt-0.5">
            <div className="w-4 h-4 rounded-full bg-teal-500/10 border border-teal-500/30 flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-teal-400 shadow-[0_0_8px_#14b8a6]" />
            </div>
        </div>
        <div>
            <p className="text-xs font-bold text-slate-200">{title}</p>
            <p className="text-[10px] text-slate-500 mt-0.5 font-medium leading-relaxed">{desc}</p>
        </div>
    </div>
);

// SVG Area Chart Component
const SvgChart = ({ points, mode }: { points: any[], mode: 'psnr' | 'size' }) => {
    const width = 500;
    const height = 150;
    const padding = 20;

    const values = points.map(p => mode === 'psnr' ? (p.psnr || 40) : (p.data_size || 100));
    
    const minVal = Math.min(...values) * 0.9;
    const maxVal = Math.max(...values) * 1.1 || 1;
    const range = maxVal - minVal;

    // Map data points to SVG grid coordinates
    const coordinates = points.map((p, index) => {
        const x = padding + (index / (points.length - 1)) * (width - padding * 2);
        const val = mode === 'psnr' ? (p.psnr || 40) : (p.data_size || 100);
        const y = height - padding - ((val - minVal) / range) * (height - padding * 2);
        return { x, y, label: mode === 'psnr' ? `${val.toFixed(1)}` : `${val}B` };
    });

    // Generate Path string
    let pathD = '';
    let fillD = '';
    
    if (coordinates.length > 0) {
        pathD = `M ${coordinates[0].x} ${coordinates[0].y}`;
        for (let i = 1; i < coordinates.length; i++) {
            pathD += ` L ${coordinates[i].x} ${coordinates[i].y}`;
        }
        
        fillD = `${pathD} L ${coordinates[coordinates.length - 1].x} ${height - padding} L ${coordinates[0].x} ${height - padding} Z`;
    }

    return (
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
            <defs>
                <linearGradient id="chart-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0d9488" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#0d9488" stopOpacity="0.0" />
                </linearGradient>
            </defs>

            {/* Grid Line Helpers */}
            <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="rgba(255,255,255,0.03)" strokeDasharray="3" />
            <line x1={padding} y1={height / 2} x2={width - padding} y2={height / 2} stroke="rgba(255,255,255,0.03)" strokeDasharray="3" />
            <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="rgba(255,255,255,0.06)" />

            {/* Area under the line */}
            {fillD && <path d={fillD} fill="url(#chart-grad)" />}

            {/* Stroke Line */}
            {pathD && (
                <path 
                    d={pathD} 
                    fill="none" 
                    stroke="#0d9488" 
                    strokeWidth="3.5" 
                    strokeLinecap="round"
                    strokeLinejoin="round" 
                    className="drop-shadow-[0_2px_8px_rgba(20,184,166,0.4)]"
                />
            )}

            {/* Glowing dots & Value labels */}
            {coordinates.map((c, i) => (
                <g key={i} className="group cursor-pointer">
                    <circle 
                        cx={c.x} 
                        cy={c.y} 
                        r="5" 
                        fill="#090d16" 
                        stroke="#0d9488" 
                        strokeWidth="3" 
                        className="transition-all duration-300 hover:r-7" 
                    />
                    <text 
                        x={c.x} 
                        y={c.y - 12} 
                        fill="#0d9488" 
                        fontSize="9" 
                        fontWeight="bold"
                        textAnchor="middle"
                        className="opacity-80 font-mono"
                    >
                        {c.label}
                    </text>
                </g>
            ))}
        </svg>
    );
};
