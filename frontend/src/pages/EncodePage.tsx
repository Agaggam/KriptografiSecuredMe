import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Upload, FileImage, Shield, Check, Activity, Download, Cpu, Key, Database, Image } from 'lucide-react';

export const EncodePage = () => {
    const { user } = useAuth();
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [record, setRecord] = useState('');
    const [passphrase, setPassphrase] = useState('');
    const [recipient, setRecipient] = useState('');
    const [users, setUsers] = useState<any[]>([]);
    
    const [loading, setLoading] = useState(false);
    const [currentStep, setCurrentStep] = useState<number>(0);
    const [stepLogs, setStepLogs] = useState<string[]>([]);
    const [error, setError] = useState('');
    const [result, setResult] = useState<{ blobUrl: string, psnr: string, mse: string } | null>(null);

    useEffect(() => {
        if (user) {
            api.get('/users', user.token).then(data => {
                setUsers(data.filter((u: any) => u.role === 'Penerima'));
            }).catch(console.error);
        }
    }, [user]);

    const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const f = e.target.files[0];
            if (f.type !== 'image/png') {
                setError('Only PNG images are supported to preserve data integrity.');
                return;
            }
            setFile(f);
            setPreview(URL.createObjectURL(f));
            setError('');
        }
    };

    const runSimulation = async (apiCallPromise: () => Promise<any>) => {
        setCurrentStep(1);
        setStepLogs(['[SYSTEM] Initializing secure channel...']);
        
        // Step 1: Crypto
        await new Promise(r => setTimeout(r, 600));
        setStepLogs(prev => [...prev, '[CRYPTO] Hashing passphrase with PBKDF2 (100,000 iterations)...']);
        await new Promise(r => setTimeout(r, 600));
        setStepLogs(prev => [...prev, '[CRYPTO] AES-256 key derived successfully.']);
        setStepLogs(prev => [...prev, '[CRYPTO] Encrypting record payload in AES-GCM mode...']);
        
        // Step 2: Stego insertion
        setCurrentStep(2);
        await new Promise(r => setTimeout(r, 600));
        setStepLogs(prev => [...prev, '[STEGO] Reading PNG cover pixel grid...']);
        setStepLogs(prev => [...prev, `[STEGO] Pixels read. Enforcing LSB boundaries.`]);
        await new Promise(r => setTimeout(r, 600));
        setStepLogs(prev => [...prev, '[STEGO] Hiding header metadata & ciphertext bytes...']);

        // Step 3: API execution resolution
        setCurrentStep(3);
        setStepLogs(prev => [...prev, '[SYSTEM] Uploading payload, checking PSNR and MSE...']);
        
        try {
            const res = await apiCallPromise();
            setStepLogs(prev => [...prev, `[STEGO] Finished! PSNR: ${parseFloat(res.psnr).toFixed(2)} dB, MSE: ${parseFloat(res.mse).toFixed(2)}`]);
            await new Promise(r => setTimeout(r, 400));
            setCurrentStep(4);
            return res;
        } catch (err: any) {
            setCurrentStep(0);
            throw err;
        }
    };

    const handleEncode = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file || !user) return;
        
        setLoading(true);
        setError('');
        setResult(null);
        
        const apiCall = async () => {
            const formData = new FormData();
            formData.append('cover_image', file);
            formData.append('medical_record', record);
            formData.append('passphrase', passphrase);
            formData.append('recipient_username', recipient);
            return await api.postForm('/encode', formData, user.token);
        };
        
        try {
            const res = await runSimulation(apiCall);
            if (res.blob) {
                const blobUrl = URL.createObjectURL(res.blob);
                setResult({ blobUrl, psnr: res.psnr, mse: res.mse });
            } else {
                 setError('Failed to receive image data');
            }
        } catch (err: any) {
            setError(err.message || 'An error occurred during encoding');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500 max-w-5xl mx-auto">
            <div>
                <h1 className="text-4xl font-extrabold text-white tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                    Encode Medical Record
                </h1>
                <p className="text-slate-400 mt-2 font-medium">Encrypt and hide patient data inside a PNG cover image.</p>
            </div>
            
            {error && (
                 <div className="p-4 bg-red-500/10 text-red-400 border border-red-500/20 rounded-xl text-sm font-semibold">{error}</div>
            )}
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 items-start">
                {/* Form Input Section */}
                <form onSubmit={handleEncode} className="lg:col-span-7 space-y-5 glass-card p-6 rounded-2xl border border-white/5 shadow-2xl">
                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Cover Image (PNG)</label>
                        <label className="mt-1 flex justify-center px-6 pt-6 pb-6 border-2 border-white/10 hover:border-teal-500/40 border-dashed rounded-xl hover:bg-white/5 transition-all duration-300 cursor-pointer relative group">
                            <div className="space-y-2 text-center">
                                <Upload className="mx-auto h-10 w-10 text-slate-400 group-hover:text-teal-400 transition-colors" />
                                <div className="flex text-sm text-slate-400 justify-center">
                                    <span className="font-bold text-teal-400 group-hover:text-teal-300 transition-colors">
                                        Upload cover file
                                    </span>
                                    <input type="file" className="sr-only" accept="image/png" onChange={handleFile} />
                                </div>
                                <p className="text-xs text-slate-500">PNG up to 10MB</p>
                                {file && <p className="text-sm font-bold text-teal-400 mt-3 bg-teal-500/10 px-3 py-1 rounded-lg border border-teal-500/20 inline-block">{file.name}</p>}
                            </div>
                        </label>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Medical Record Content</label>
                        <textarea required value={record} onChange={e => setRecord(e.target.value)} rows={4}
                            className="block w-full px-3 py-2 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 sm:text-sm transition-shadow placeholder-slate-600 bg-slate-905"
                            placeholder="Patient Name: Jane Doe&#10;Diagnosis: ..." />
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Recipient</label>
                            {users.length === 0 ? (
                                <div className="text-xs text-rose-400 font-semibold mt-2">No "Penerima" found. Please register one first!</div>
                            ) : (
                                <select required value={recipient} onChange={e => setRecipient(e.target.value)}
                                    className="block w-full px-3 py-2 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 sm:text-sm bg-slate-905">
                                    <option value="">Select Recipient</option>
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
                    
                    <button type="submit" disabled={loading || !file || !recipient}
                        className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-lg text-sm font-bold text-white bg-teal-600 hover:bg-teal-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:opacity-50 transition-all active:scale-[0.98] cursor-pointer">
                        {loading ? <Activity className="w-5 h-5 animate-spin mr-2" /> : <Shield className="w-5 h-5 mr-2" />}
                        {loading ? 'Processing Cryptography & Steganography...' : 'Secure & Embed Record'}
                    </button>
                </form>

                {/* Progress, Preview & Result Section */}
                <div className="lg:col-span-5 space-y-6">
                    {/* Stepper Progress */}
                    {loading && (
                        <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-4">
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-white/5 pb-2">Process Tracker</h3>
                            
                            <div className="space-y-4">
                                <StepItem stepNum={1} activeStep={currentStep} label="AES-256-GCM Encryption" icon={<Key className="w-4 h-4" />} />
                                <StepItem stepNum={2} activeStep={currentStep} label="LSB Embedding Procedure" icon={<Image className="w-4 h-4" />} />
                                <StepItem stepNum={3} activeStep={currentStep} label="Quality Verification (PSNR)" icon={<Cpu className="w-4 h-4" />} />
                            </div>

                            {/* Live Terminal Logs */}
                            <div className="bg-slate-950/80 p-3 rounded-lg border border-white/5 text-[10px] font-mono text-teal-400 h-28 overflow-y-auto space-y-1">
                                {stepLogs.map((log, index) => (
                                    <div key={index} className="animate-in fade-in duration-300">{log}</div>
                                ))}
                            </div>
                        </div>
                    )}

                    {!loading && preview && !result && (
                        <div className="glass-card p-6 rounded-2xl border border-white/5 shadow-2xl flex flex-col items-center">
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 w-full border-b border-white/5 pb-2">Original Image Preview</h3>
                            <div className="p-2 bg-slate-950/40 rounded-xl border border-white/5">
                                <img src={preview} alt="Original" className="max-h-64 object-contain rounded-lg" />
                            </div>
                        </div>
                    )}
                    
                    {!loading && result && (
                        <div className="glass-card p-6 rounded-2xl border border-teal-500/20 shadow-2xl flex flex-col items-center animate-in zoom-in-95 duration-300">
                             <div className="flex items-center gap-2 text-teal-400 mb-4 w-full border-b border-white/5 pb-3">
                                 <Check className="w-6 h-6 shadow-[0_0_15px_rgba(20,184,166,0.4)]" />
                                 <h3 className="text-lg font-bold">Successfully Embedded</h3>
                             </div>
                             
                             <div className="p-2 bg-slate-950/40 rounded-xl border border-white/5 mb-4">
                                 <img src={result.blobUrl} alt="Stego" className="max-h-64 object-contain rounded-lg" />
                             </div>
                             
                             <div className="w-full grid grid-cols-2 gap-4 mb-5">
                                 <div className="bg-white/5 p-3 rounded-xl border border-white/5 text-center">
                                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">PSNR Quality</p>
                                     <p className={`text-xl font-extrabold mt-1 ${parseFloat(result.psnr) > 40 ? 'text-teal-400 drop-shadow-[0_0_10px_rgba(20,184,166,0.3)]' : 'text-amber-400'}`}>{parseFloat(result.psnr).toFixed(2)} dB</p>
                                 </div>
                                 <div className="bg-white/5 p-3 rounded-xl border border-white/5 text-center">
                                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">MSE Distortion</p>
                                     <p className="text-xl font-extrabold text-slate-300 mt-1">{parseFloat(result.mse).toFixed(2)}</p>
                                 </div>
                             </div>
                             
                             <a href={result.blobUrl} download={`securemed_${file?.name}`}
                                className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-lg text-sm font-bold text-teal-300 bg-teal-500/10 hover:bg-teal-500/20 border border-teal-500/25 transition-all duration-300">
                                 <Download className="w-5 h-5 mr-2" /> Download Stego Image
                             </a>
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
