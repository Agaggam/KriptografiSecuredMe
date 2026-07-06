import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Activity, CheckCircle, XCircle } from 'lucide-react';

export const HistoryPage = () => {
    const { user } = useAuth();
    const [logs, setLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedLog, setSelectedLog] = useState<any | null>(null);

    useEffect(() => {
        if (user) {
            api.get('/history', user.token)
                .then(setLogs)
                .catch(console.error)
                .finally(() => setLoading(false));
        }
    }, [user]);

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div>
                <h1 className="text-4xl font-extrabold text-white tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                    Transfer History
                </h1>
                <p className="text-slate-400 mt-2 font-medium">Log of all your medical record transfers.</p>
            </div>
            
            <div className="glass-card shadow-2xl rounded-2xl border border-white/5 overflow-hidden">
                {loading ? (
                    <div className="flex h-32 items-center justify-center">
                        <Activity className="w-6 h-6 text-teal-400 animate-spin" />
                    </div>
                ) : logs.length === 0 ? (
                    <div className="p-12 text-center text-slate-400 font-semibold">No transfer history found.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-white/5">
                            <thead className="bg-slate-950/40">
                                <tr>
                                    <th className="px-6 py-4.5 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Date</th>
                                    <th className="px-6 py-4.5 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Action</th>
                                    <th className="px-6 py-4.5 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">File Name</th>
                                    <th className="px-6 py-4.5 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Opposite Party</th>
                                    <th className="px-6 py-4.5 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Size</th>
                                    <th className="px-6 py-4.5 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {logs.map((log: any) => (
                                    <tr 
                                        key={log.id} 
                                        onClick={() => setSelectedLog(log)}
                                        className="hover:bg-white/10 transition-colors cursor-pointer"
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300 font-medium">
                                            {new Date(log.timestamp).toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${
                                                log.action_type === 'Encode' 
                                                    ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20' 
                                                    : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                                            }`}>
                                                {log.action_type}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-200 font-medium">
                                            {log.filename}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-200 font-medium">
                                            {user?.role === 'Pengirim' ? log.recipient_username : log.sender_username}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                                            {log.data_size} bytes
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            {log.status === 'Success' ? (
                                                <span className="flex items-center text-emerald-400 font-bold">
                                                    <CheckCircle className="w-4 h-4 mr-2 shadow-[0_0_10px_rgba(52,211,153,0.3)]" /> Success
                                                </span>
                                            ) : (
                                                <span className="flex items-center text-rose-400 font-bold" title={log.status}>
                                                    <XCircle className="w-4 h-4 mr-2 shadow-[0_0_10px_rgba(251,113,133,0.3)]" /> Failed
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Modal for Details */}
            {selectedLog && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="glass-card max-w-lg w-full rounded-2xl border border-white/10 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-white/5 flex justify-between items-center">
                            <h3 className="text-xl font-bold text-white">Transfer Detail</h3>
                            <button 
                                onClick={() => setSelectedLog(null)}
                                className="text-slate-400 hover:text-white transition-colors"
                            >
                                <XCircle className="w-6 h-6" />
                            </button>
                        </div>
                        <div className="p-6">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="bg-slate-900/50 p-4 rounded-xl border border-white/5">
                                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Date</div>
                                    <div className="text-sm font-medium text-slate-200">{new Date(selectedLog.timestamp).toLocaleString()}</div>
                                </div>

                                <div className="bg-slate-900/50 p-4 rounded-xl border border-white/5">
                                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Action</div>
                                    <div className="text-sm font-medium text-slate-200">
                                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold ${
                                            selectedLog.action_type === 'Encode' 
                                                ? 'bg-teal-500/10 text-teal-400' 
                                                : 'bg-indigo-500/10 text-indigo-400'
                                        }`}>
                                            {selectedLog.action_type}
                                        </span>
                                    </div>
                                </div>

                                <div className="bg-slate-900/50 p-4 rounded-xl border border-white/5 sm:col-span-2">
                                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">File Name</div>
                                    <div className="text-sm font-mono text-slate-200 break-all bg-black/20 p-2 rounded-lg border border-white/5 mt-2">{selectedLog.filename}</div>
                                </div>

                                <div className="bg-slate-900/50 p-4 rounded-xl border border-white/5">
                                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Opposite Party</div>
                                    <div className="text-sm font-medium text-slate-200 flex items-center gap-2">
                                        <div className="w-6 h-6 rounded-full bg-indigo-500/20 flex items-center justify-center text-xs text-indigo-400 font-bold border border-indigo-500/30">
                                            {(user?.role === 'Pengirim' ? selectedLog.recipient_username : selectedLog.sender_username)?.[0]?.toUpperCase()}
                                        </div>
                                        {user?.role === 'Pengirim' ? selectedLog.recipient_username : selectedLog.sender_username}
                                    </div>
                                </div>

                                <div className="bg-slate-900/50 p-4 rounded-xl border border-white/5">
                                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Payload Size</div>
                                    <div className="text-sm font-medium text-slate-200">{selectedLog.data_size} bytes</div>
                                </div>
                                
                                <div className="bg-slate-900/50 p-4 rounded-xl border border-white/5 sm:col-span-2 flex justify-between items-center">
                                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Status</div>
                                    <div className="text-sm font-medium">
                                        {selectedLog.status === 'Success' ? (
                                            <span className="flex items-center text-emerald-400 font-bold bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/20">
                                                <CheckCircle className="w-4 h-4 mr-2" /> Success
                                            </span>
                                        ) : (
                                            <span className="flex items-center text-rose-400 font-bold bg-rose-500/10 px-3 py-1 rounded-lg border border-rose-500/20">
                                                <XCircle className="w-4 h-4 mr-2" /> {selectedLog.status}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="p-4 border-t border-white/5 bg-slate-900/50 flex justify-end">
                            <button 
                                onClick={() => setSelectedLog(null)}
                                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 font-semibold hover:bg-slate-700 transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
