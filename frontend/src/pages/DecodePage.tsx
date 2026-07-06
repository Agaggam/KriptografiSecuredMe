import React, { useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Upload, Unlock, Activity, Copy, Check, Cpu, Key, Database } from 'lucide-react';

export const DecodePage = () => {
    const { user } = useAuth();
    const [file, setFile] = useState<File | null>(null);
    const [passphrase, setPassphrase] = useState('');
    const [sender, setSender] = useState('');
    const [users, setUsers] = useState<any[]>([]);
    
    const [loading, setLoading] = useState(false);
    const [currentStep, setCurrentStep] = useState<number>(0);
    const [stepLogs, setStepLogs] = useState<string[]>([]);
    const [error, setError] = useState('');
    const [result, setResult] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    React.useEffect(() => {
        if (user) {
            api.get('/users', user.token).then(data => {
                setUsers(data.filter((u: any) => u.role === 'Pengirim'));
            }).catch(console.error);
        }
    }, [user]);

    const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setError('');
            setResult(null);
        }
    };

    const runSimulation = async (apiCallPromise: () => Promise<any>) => {
        setCurrentStep(1);
        setStepLogs(['[SYSTEM] Parsing stego file...']);
        
        // Step 1: Stego parse
        await new Promise(r => setTimeout(r, 600));
        setStepLogs(prev => [...prev, '[STEGO] Scanning pixel channels for LSB signature...']);
        await new Promise(r => setTimeout(r, 600));
        setStepLogs(prev => [...prev, '[STEGO] Extracting 32-bit header payload length...']);
        
        // Step 2: Extract bits
        setCurrentStep(2);
        await new Promise(r => setTimeout(r, 600));
        setStepLogs(prev => [...prev, '[STEGO] Unpacking binary bits from image pixels...']);
        setStepLogs(prev => [...prev, '[STEGO] Ciphertext stream isolated successfully.']);

        // Step 3: Decrypt
        setCurrentStep(3);
        await new Promise(r => setTimeout(r, 600));
        setStepLogs(prev => [...prev, '[CRYPTO] Deriving key using PBKDF2...']);
        setStepLogs(prev => [...prev, '[CRYPTO] Verifying AES-256-GCM authentication tag...']);
        
        try {
            const res = await apiCallPromise();
            setStepLogs(prev => [...prev, '[CRYPTO] Authentication verified. Integrity checks passed.']);
            await new Promise(r => setTimeout(r, 400));
            setCurrentStep(4);
            return res;
        } catch (err: any) {
            setCurrentStep(0);
            throw err;
        }
    };

    const handleDecode = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file || !user || !sender) return;
        
        setLoading(true);
        setError('');
        setResult(null);
        
        const apiCall = async () => {
            const formData = new FormData();
            formData.append('stego_image', file);
            formData.append('passphrase', passphrase);
            formData.append('sender_username', sender);
            return await api.postForm('/decode', formData, user.token);
        };
        
        try {
            const res = await runSimulation(apiCall);
            setResult(res.decrypted_text);
        } catch (err: any) {
            setError(err.message || 'Decryption failed. Invalid passphrase or corrupted image.');
        } finally {
            setLoading(false);
        }
    };
    
    const copyToClipboard = () => {
        if (result) {
            navigator.clipboard.writeText(result);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500 max-w-5xl mx-auto">
            <div>
                <h1 className="text-4xl font-extrabold text-white tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                    Decode Medical Record
                </h1>
                <p className="text-slate-400 mt-2 font-medium">Extract and decrypt data from a stego PNG image.</p>
            </div>
            
            {error && (
                 <div className="p-4 bg-red-500/10 text-red-400 border border-red-500/20 rounded-xl text-sm font-semibold">{error}</div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 items-start">
                <div className="lg:col-span-7 glass-card p-6 rounded-2xl border border-white/5 shadow-2xl">
                    <form onSubmit={handleDecode} className="space-y-6">
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Stego Image (PNG)</label>
                            <label className="mt-1 flex justify-center px-6 pt-6 pb-6 border-2 border-white/10 hover:border-teal-500/40 border-dashed rounded-xl hover:bg-white/5 transition-all duration-300 cursor-pointer relative group">
                                <div className="space-y-2 text-center">
                                    <Upload className="mx-auto h-10 w-10 text-slate-400 group-hover:text-teal-400 transition-colors" />
                                    <div className="flex text-sm text-slate-400 justify-center">
                                        <span className="font-bold text-teal-400 group-hover:text-teal-300 transition-colors">
                                            {file ? file.name : 'Upload stego file'}
                                        </span>
                                        <input type="file" className="sr-only" accept="image/png" onChange={handleFile} />
                                    </div>
                                    {file && <p className="text-xs text-slate-500 mt-1">File selected</p>}
                                </div>
                            </label>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Sender</label>
                                {users.length === 0 ? (
                                    <div className="text-xs text-rose-400 font-semibold mt-2">No "Pengirim" found. Please wait until someone registers.</div>
                                ) : (
                                    <select required value={sender} onChange={e => setSender(e.target.value)}
                                        className="block w-full px-3 py-2 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 sm:text-sm bg-slate-905">
                                        <option value="">Select Sender</option>
                                        {users.map(u => <option key={u.id} value={u.username}>{u.username}</option>)}
                                    </select>
                                )}
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Passphrase</label>
                                <input type="password" required value={passphrase} onChange={e => setPassphrase(e.target.value)}
                                    className="block w-full px-3 py-2 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 sm:text-sm bg-slate-905" />
                            </div>
                        </div>
                        
                        <button type="submit" disabled={loading || !file}
                            className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-lg text-sm font-bold text-white bg-teal-600 hover:bg-teal-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:opacity-50 transition-all active:scale-[0.98] cursor-pointer">
                            {loading ? <Activity className="w-5 h-5 animate-spin mr-2" /> : <Unlock className="w-5 h-5 mr-2" />}
                            {loading ? 'Processing Cryptanalysis...' : 'Extract & Decrypt Record'}
                        </button>
                    </form>
                </div>

                {/* Progress & Log section */}
                <div className="lg:col-span-5 space-y-6">
                    {loading && (
                        <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-4">
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-white/5 pb-2">Process Tracker</h3>
                            
                            <div className="space-y-4">
                                <StepItem stepNum={1} activeStep={currentStep} label="LSB Header Scanning" icon={<Database className="w-4 h-4" />} />
                                <StepItem stepNum={2} activeStep={currentStep} label="Payload Bit Extraction" icon={<Cpu className="w-4 h-4" />} />
                                <StepItem stepNum={3} activeStep={currentStep} label="AES-GCM Authenticated Decrypt" icon={<Key className="w-4 h-4" />} />
                            </div>

                            {/* Live Terminal Logs */}
                            <div className="bg-slate-950/80 p-3 rounded-lg border border-white/5 text-[10px] font-mono text-teal-400 h-28 overflow-y-auto space-y-1">
                                {stepLogs.map((log, index) => (
                                    <div key={index} className="animate-in fade-in duration-300">{log}</div>
                                ))}
                            </div>
                        </div>
                    )}

                    {!loading && result && (
                        <div className="glass-card p-6 rounded-2xl border border-teal-500/20 shadow-2xl animate-in slide-in-from-bottom-4 duration-300">
                            <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-3">
                                <h3 className="text-lg font-bold text-teal-400 flex items-center gap-2 drop-shadow-[0_0_10px_rgba(20,184,166,0.3)]">
                                    <Unlock className="w-5 h-5 animate-bounce" /> Decrypted Record
                                </h3>
                                <button onClick={copyToClipboard}
                                    className="flex items-center text-xs font-bold text-teal-400 hover:text-teal-300 transition-colors bg-teal-500/10 border border-teal-500/20 hover:bg-teal-500/20 px-3.5 py-2 rounded-lg cursor-pointer shadow-md">
                                    {copied ? <Check className="w-4 h-4 mr-1.5 text-emerald-400" /> : <Copy className="w-4 h-4 mr-1.5" />}
                                    {copied ? 'Copied!' : 'Copy to Clipboard'}
                                </button>
                            </div>
                            <pre className="whitespace-pre-wrap text-sm text-slate-100 font-mono bg-slate-950/60 p-4 rounded-xl border border-white/5 leading-relaxed shadow-inner">
                                {result}
                            </pre>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const StepItem = ({ stepNum, activeStep, label, icon }: { stepNum: number, activeStep: number, label: string, icon: React.ReactNode }) => {
    const isCompleted = activeStep > stepNum;
    const isActive = activeStep === stepNum;
    
    return (
        <div className="flex items-center gap-3 transition-opacity duration-300">
            <div className={`p-2 rounded-lg border ${
                isCompleted 
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                    : isActive 
                        ? 'bg-teal-500/10 border-teal-500/30 text-teal-400 animate-pulse' 
                        : 'bg-white/5 border-white/5 text-slate-600'
            }`}>
                {isCompleted ? <Check className="w-4 h-4" /> : icon}
            </div>
            <span className={`text-xs font-semibold ${
                isCompleted ? 'text-slate-400' : isActive ? 'text-teal-400 font-bold' : 'text-slate-600'
            }`}>
                {label}
            </span>
        </div>
    );
};
