import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Film, Star, Image as ImageIcon, Music, Play } from 'lucide-react';
import useGameSession from '../../../hooks/useGameSession';

const TalentShowcase = () => {
    const navigate = useNavigate();
    const { completeSession, childId } = useGameSession('Talent Showcase', 'Talent');

    // Mock data - in a real app, this would come from the backend/localStorage
    const portfolio = [
        { id: 1, type: 'drawing', title: 'My Cool Dragon', date: '2 days ago', color: 'bg-pink-100' },
        { id: 2, type: 'audio', title: 'Funny Robot Voice', date: 'Yesterday', color: 'bg-blue-100' },
        { id: 3, type: 'drawing', title: 'Sunset at Beach', date: 'Today', color: 'bg-orange-100' },
        { id: 4, type: 'video', title: 'Magic Trick Performance', date: 'Last week', color: 'bg-purple-100' },
    ];

    const handleExit = () => {
        navigate('/child-dashboard/' + (childId === 'guest' ? 'guest' : childId));
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-fuchsia-500 to-pink-600 p-6 flex flex-col font-comic">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <button
                    onClick={handleExit}
                    className="bg-white p-3 rounded-full hover:scale-110 transition-transform shadow-lg"
                >
                    <ArrowLeft className="h-8 w-8 text-pink-600" />
                </button>
                <div className="bg-white/20 backdrop-blur px-6 py-2 rounded-2xl border-2 border-white/40">
                    <h1 className="text-3xl font-black text-white drop-shadow-md flex items-center gap-3">
                        <Film className="h-8 w-8 text-pink-200" /> Talent Showcase
                    </h1>
                </div>
                <div className="w-14" />
            </div>

            {/* Main Content */}
            <div className="flex-1 max-w-6xl mx-auto w-full">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {/* Upload/Create New Card */}
                    <div className="bg-white/20 backdrop-blur-md rounded-[2.5rem] border-4 border-dashed border-white/40 flex flex-col items-center justify-center p-8 hover:bg-white/30 transition-all cursor-pointer group min-h-[300px]">
                        <div className="bg-white/40 p-6 rounded-full mb-4 group-hover:scale-110 transition-transform">
                            <Star className="h-16 w-16 text-white" />
                        </div>
                        <h3 className="text-2xl font-black text-white text-center">Create New Masterpiece</h3>
                    </div>

                    {/* Portfolio Items */}
                    {portfolio.map(item => (
                        <div key={item.id} className="bg-white rounded-[2.5rem] p-6 shadow-xl hover:-translate-y-2 transition-transform duration-300 flex flex-col relative overflow-hidden group">
                            <div className={`h-40 rounded-[2rem] ${item.color} mb-4 flex items-center justify-center relative`}>
                                {item.type === 'drawing' && <ImageIcon className="h-16 w-16 text-slate-400 opacity-50" />}
                                {item.type === 'audio' && <Music className="h-16 w-16 text-slate-400 opacity-50" />}
                                {item.type === 'video' && <Play className="h-16 w-16 text-slate-400 opacity-50" />}

                                <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-[2rem]">
                                    <button className="bg-white p-3 rounded-full shadow-lg transform scale-0 group-hover:scale-100 transition-transform duration-300">
                                        <Play className="h-8 w-8 text-pink-500 ml-1" />
                                    </button>
                                </div>
                            </div>

                            <div className="flex-1">
                                <span className={`inline-block px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider mb-2 ${item.type === 'drawing' ? 'bg-pink-100 text-pink-600' :
                                    item.type === 'audio' ? 'bg-blue-100 text-blue-600' : 'bg-purple-100 text-purple-600'
                                    }`}>
                                    {item.type}
                                </span>
                                <h3 className="text-xl font-black text-slate-800 leading-tight">{item.title}</h3>
                                <p className="text-slate-400 font-medium text-sm mt-1">{item.date}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default TalentShowcase;
