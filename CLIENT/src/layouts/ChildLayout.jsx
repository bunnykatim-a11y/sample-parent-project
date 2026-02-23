import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, Cloud, Sun } from 'lucide-react';

const ChildLayout = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#FFF5F1] to-[#FFE8D6] font-comic relative overflow-hidden">
            {/* Background Animations */}
            <div className="absolute top-20 left-10 text-yellow-300 animate-float opacity-50 pointer-events-none">
                <Sun size={64} strokeWidth={2} />
            </div>
            <div className="absolute top-40 right-20 text-blue-200 animate-float opacity-50 pointer-events-none" style={{ animationDelay: '1s' }}>
                <Cloud size={80} fill="currentColor" stroke="none" />
            </div>
            <div className="absolute bottom-20 left-20 text-pink-200 animate-bounce opacity-50 pointer-events-none" style={{ animationDuration: '3s' }}>
                <Star size={48} fill="currentColor" stroke="none" />
            </div>

            <header className="bg-white/80 backdrop-blur-md border-b-4 border-orange-200 p-4 sticky top-0 z-20 flex justify-between items-center shadow-soft">
                <button
                    onClick={() => navigate('/')}
                    className="flex items-center text-orange-500 font-bold hover:bg-orange-100 px-6 py-3 rounded-full transition-all hover:scale-105 active:scale-95 border-2 border-transparent hover:border-orange-300"
                >
                    <ArrowLeft className="mr-2 h-6 w-6" strokeWidth={3} /> Exit
                </button>
                <div className="flex items-center gap-2">
                    <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-pink-500 drop-shadow-sm tracking-wide">
                        ParentPal Kids
                    </span>
                    <span className="text-3xl">🚀</span>
                </div>
                <div className="w-24"></div> {/* Spacer */}
            </header>

            <main className="p-4 md:p-8 max-w-6xl mx-auto relative z-10">
                <div className="animate-fade-in">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default ChildLayout;
