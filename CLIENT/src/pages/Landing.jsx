import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Baby, Shield, Smile, Lock, ChevronRight } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

const Landing = () => {
    const navigate = useNavigate();
    const [pin, setPin] = useState('');
    const [showPin, setShowPin] = useState(false);
    const [error, setError] = useState('');

    const handleParentAccess = () => {
        setShowPin(true);
    };

    const submitPin = (e) => {
        e.preventDefault();
        if (pin === '1234') {
            navigate('/dashboard');
        } else {
            setError('Incorrect PIN');
            setTimeout(() => setError(''), 2000);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/50 flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
            {/* Background Decorations */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
                <div className="absolute top-10 left-10 w-64 h-64 bg-primary-200/20 rounded-full blur-3xl animate-float"></div>
                <div className="absolute bottom-20 right-20 w-80 h-80 bg-secondary-200/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }}></div>
            </div>

            <div className="relative z-10 w-full max-w-5xl mx-auto">
                <div className="mb-12 text-center animate-fade-in">
                    <div className="inline-flex items-center justify-center p-3 bg-white rounded-2xl shadow-soft mb-6 animate-slide-in">
                        <div className="h-12 w-12 bg-primary-50 rounded-xl flex items-center justify-center text-primary-500">
                            <Baby className="h-8 w-8" />
                        </div>
                        <span className="ml-3 text-2xl font-heading font-bold text-slate-900 tracking-tight">ParentPal</span>
                    </div>
                    <h1 className="text-5xl md:text-6xl font-heading font-extrabold text-slate-800 mb-6 tracking-tight leading-tight">
                        Smart Parenting,<br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-secondary-500">Magical Learning</span>
                    </h1>
                    <p className="text-slate-500 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
                        The all-in-one platform for managing your child's digital life while providing a safe, AI-powered learning environment.
                    </p>
                </div>

                {!showPin ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl mx-auto animate-slide-in" style={{ animationDelay: '0.2s' }}>
                        {/* Parent Mode Card */}
                        <div onClick={handleParentAccess} className="group relative bg-white rounded-[2rem] p-1 shadow-soft hover:shadow-glow transition-all duration-300 cursor-pointer hover:-translate-y-1">
                            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            <div className="relative h-full bg-white rounded-[1.8rem] p-8 flex flex-col items-center text-center border border-slate-100 overflow-hidden">
                                <div className="h-24 w-24 bg-blue-50 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                                    <Shield className="h-10 w-10 text-blue-500" />
                                </div>
                                <h2 className="text-2xl font-bold font-heading text-slate-800 mb-3">Parent Dashboard</h2>
                                <p className="text-slate-500 mb-8 leading-relaxed">
                                    Access analytics, manage profiles, and control settings with secure access.
                                </p>
                                <div className="mt-auto w-full">
                                    <button className="w-full py-4 rounded-xl bg-slate-50 text-slate-700 font-bold hover:bg-slate-100 transition-colors flex items-center justify-center group-hover:text-primary-600">
                                        Enter Parent Mode <ChevronRight className="ml-2 h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Child Mode Card */}
                        <div onClick={() => navigate('/child-dashboard')} className="group relative bg-white rounded-[2rem] p-1 shadow-soft hover:shadow-glow transition-all duration-300 cursor-pointer hover:-translate-y-1 ring-2 ring-transparent hover:ring-green-400/30">
                            <div className="absolute inset-0 bg-gradient-to-br from-green-400/5 to-yellow-400/5 rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            <div className="relative h-full bg-white rounded-[1.8rem] p-8 flex flex-col items-center text-center border border-slate-100 overflow-hidden">
                                <div className="h-24 w-24 bg-green-50 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 group-hover:rotate-6">
                                    <Smile className="h-10 w-10 text-green-500" />
                                </div>
                                <h2 className="text-2xl font-bold font-comic text-slate-800 mb-3">Kids Space</h2>
                                <p className="text-slate-500 mb-8 leading-relaxed">
                                    A safe place for games, stories, and learning with your AI friend.
                                </p>
                                <div className="mt-auto w-full">
                                    <button className="w-full py-4 rounded-xl bg-gradient-to-r from-green-400 to-emerald-500 text-white font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center transform group-hover:scale-105 active:scale-95">
                                        Play Now! 🚀
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="max-w-md mx-auto animate-in zoom-in-95 duration-300">
                        <div className="bg-white rounded-[2rem] shadow-2xl p-8 border border-slate-100">
                            <div className="text-center mb-8">
                                <div className="h-16 w-16 bg-primary-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-primary-500">
                                    <Lock className="h-8 w-8" />
                                </div>
                                <h2 className="text-2xl font-bold font-heading text-slate-900">Parent Access</h2>
                                <p className="text-slate-500 mt-2">Enter your 4-digit PIN to continue</p>
                            </div>

                            <form onSubmit={submitPin} className="space-y-6">
                                <input
                                    type="password"
                                    maxLength="4"
                                    className="w-full text-center text-4xl tracking-[0.5em] font-mono font-bold h-20 rounded-2xl bg-slate-50 border-2 border-slate-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-100 outline-none transition-all placeholder:tracking-normal text-slate-800"
                                    value={pin}
                                    placeholder="••••"
                                    onChange={(e) => {
                                        setPin(e.target.value);
                                        setError('');
                                    }}
                                    autoFocus
                                />
                                {error && <p className="text-red-500 text-center font-medium animate-pulse">{error}</p>}

                                <div className="grid grid-cols-2 gap-4">
                                    <button type="button" onClick={() => { setShowPin(false); setPin(''); setError(''); }} className="py-3 px-4 rounded-xl border border-slate-200 font-bold text-slate-600 hover:bg-slate-50 transition-colors">
                                        Cancel
                                    </button>
                                    <button type="submit" className="py-3 px-4 rounded-xl bg-primary-500 text-white font-bold hover:bg-primary-600 shadow-lg shadow-primary-500/30 transition-all hover:-translate-y-0.5 active:translate-y-0">
                                        Unlock
                                    </button>
                                </div>
                            </form>
                            <p className="mt-6 text-center text-xs text-slate-400 font-medium bg-slate-50 py-2 rounded-lg">Default PIN: 1234</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Landing;
