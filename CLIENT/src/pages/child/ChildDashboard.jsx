import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Palette, Calculator, Brain, BookOpen, Puzzle, Rocket, Clock, PenTool, Search, Zap, ArrowLeft, Star, Trophy, Mic, Music, Smile, Shuffle, Video, Film, Headphones, Sun } from 'lucide-react';
import GameCard from '../../components/child/GameCard';

const learningGames = [
    {
        id: 'painting',
        title: 'Painting Studio',
        description: 'Draw anything you can imagine!',
        icon: Palette,
        color: 'from-pink-400 to-purple-500',
        path: 'painting'
    },
    {
        id: 'math',
        title: 'Math Challenge',
        description: 'Solve fun numbers puzzles!',
        icon: Calculator,
        color: 'from-blue-400 to-cyan-500',
        path: 'math'
    },
    {
        id: 'memory',
        title: 'Memory Match',
        description: 'Find the matching pairs!',
        icon: Brain,
        color: 'from-green-400 to-emerald-500',
        path: 'memory'
    },
    {
        id: 'vocab',
        title: 'Word Wizard',
        description: 'Learn new magic words!',
        icon: BookOpen,
        color: 'from-yellow-400 to-orange-500',
        path: 'vocab'
    },
    {
        id: 'puzzle',
        title: 'Logic Puzzles',
        description: 'Solve the patterns!',
        icon: Puzzle,
        color: 'from-red-400 to-pink-500',
        path: 'puzzle'
    },
    {
        id: 'science',
        title: 'Science Explorer',
        description: 'Discover space & nature!',
        icon: Rocket,
        color: 'from-indigo-400 to-violet-500',
        path: 'science'
    },
    {
        id: 'focus',
        title: 'Focus Timer',
        description: 'Stay focused and win!',
        icon: Clock,
        color: 'from-teal-400 to-green-500',
        path: 'focus'
    },
    {
        id: 'story',
        title: 'Story Builder',
        description: 'Write your own adventure!',
        icon: PenTool,
        color: 'from-purple-400 to-indigo-500',
        path: 'story'
    },
    {
        id: 'word-search',
        title: 'Word Search',
        description: 'Find hidden words!',
        icon: Search,
        color: 'from-orange-400 to-red-500',
        path: 'word-search'
    },
    {
        id: 'brain-challenge',
        title: 'Quick Brain',
        description: 'Think fast!',
        icon: Zap,
        color: 'from-yellow-400 to-lime-500',
        path: 'brain-challenge'
    }
];

const talentGames = [
    {
        id: 'sing',
        title: 'Sing & Shine',
        description: 'Sing your favorite songs!',
        icon: Mic,
        color: 'from-pink-500 to-rose-500',
        path: 'talent/sing'
    },
    {
        id: 'rhythm',
        title: 'Rhythm Tap',
        description: 'Tap to the beat!',
        icon: Music,
        color: 'from-violet-500 to-purple-600',
        path: 'talent/rhythm'
    },
    {
        id: 'story-adventure',
        title: 'Story Adventure',
        description: 'Speak your story!',
        icon: BookOpen,
        color: 'from-blue-500 to-indigo-600',
        path: 'talent/story-adventure'
    },
    {
        id: 'emotion',
        title: 'Emotion Actor',
        description: 'Show me happy!',
        icon: Smile,
        color: 'from-yellow-400 to-amber-500',
        path: 'talent/emotion'
    },
    {
        id: 'roulette',
        title: 'Talent Roulette',
        description: 'Spin for a challenge!',
        icon: Shuffle,
        color: 'from-green-500 to-emerald-600',
        path: 'talent/roulette'
    },
    {
        id: 'drawing-jam',
        title: 'Creative Jam',
        description: 'Draw to music!',
        icon: Palette,
        color: 'from-cyan-400 to-blue-500',
        path: 'talent/drawing-jam'
    },
    {
        id: 'voice-actor',
        title: 'Voice Studio',
        description: 'Be a cartoon star!',
        icon: Video,
        color: 'from-red-500 to-orange-600',
        path: 'talent/voice-actor'
    },
    {
        id: 'showcase',
        title: 'Talent Showcase',
        description: 'Your hall of fame!',
        icon: Film,
        color: 'from-fuchsia-500 to-pink-600',
        path: 'talent/showcase'
    },
    {
        id: 'beat-maker',
        title: 'Beat Maker',
        description: 'Make your own music!',
        icon: Headphones,
        color: 'from-lime-400 to-green-500',
        path: 'talent/beat-maker'
    },
    {
        id: 'confidence',
        title: 'Confidence Hero',
        description: 'You are amazing!',
        icon: Sun,
        color: 'from-amber-400 to-orange-500',
        path: 'talent/confidence'
    }
];

const ChildDashboard = () => {
    const { childId } = useParams();
    const navigate = useNavigate();
    const [child, setChild] = useState(null);
    const [activeTab, setActiveTab] = useState('learning'); // learning | talent
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (childId === 'guest') {
            setChild({
                name: 'Super Star',
                age: 5,
                usageStats: { xp: 0, level: 1 },
                hiddenGames: []
            });
            setLoading(false);
            return;
        }

        const fetchChild = async () => {
            try {
                // Fetch public list or specific child if endpoint exists
                const { data } = await api.get('/child/public/list');
                const foundChild = data.find(c => c._id === childId);

                if (foundChild) {
                    // Normalize usageStats if missing
                    if (!foundChild.usageStats) {
                        foundChild.usageStats = { xp: 0, level: 1 };
                    }
                    setChild(foundChild);
                } else {
                    // Handle not found
                    navigate('/child-dashboard/guest');
                }
            } catch (err) {
                console.error("Failed to fetch child", err);
                navigate('/child-dashboard/guest');
            } finally {
                setLoading(false);
            }
        };
        fetchChild();
    }, [childId, navigate]);

    const handlePlayNow = (gamePath) => {
        // Navigate to game route: /child-dashboard/:childId/game/:gamePath
        navigate(`/child-dashboard/${childId}/game/${gamePath}`);
    };

    if (loading) return <div className="p-10 text-center text-2xl font-comic text-blue-500 animate-pulse">Loading amazing games...</div>;
    if (!child) return null;

    const currentGames = activeTab === 'learning' ? learningGames : talentGames;
    const visibleGames = currentGames; // Show all games for now, or filter if child has hiddenGames

    return (
        <div className="space-y-8 animate-fade-in pb-20">
            {/* Top Section */}
            <div className="bg-white rounded-[2rem] p-6 shadow-xl border-b-8 border-blue-300 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-6">
                    <button onClick={() => navigate('/child-dashboard')} className="p-3 bg-slate-100 rounded-full hover:bg-slate-200 transition-colors">
                        <ArrowLeft className="h-8 w-8 text-slate-600" />
                    </button>
                    <div>
                        <h1 className="text-4xl font-black text-slate-800 tracking-tight">{child.name}</h1>
                        <p className="text-xl text-slate-500 font-bold">{child.age} Years Old</p>
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    <div className="bg-yellow-100 px-6 py-3 rounded-2xl border-4 border-yellow-200 flex items-center gap-3">
                        <Star className="h-8 w-8 text-yellow-500 fill-yellow-500 animate-spin-slow" />
                        <div className="flex flex-col">
                            <span className="text-xs font-black text-yellow-600 uppercase tracking-widest">XP Points</span>
                            <span className="text-2xl font-black text-yellow-700">{child.usageStats?.xp || 0}</span>
                        </div>
                    </div>

                    <div className="bg-purple-100 px-6 py-3 rounded-2xl border-4 border-purple-200 flex items-center gap-3">
                        <Trophy className="h-8 w-8 text-purple-500 fill-purple-500 animate-bounce" />
                        <div className="flex flex-col">
                            <span className="text-xs font-black text-purple-600 uppercase tracking-widest">Level Badge</span>
                            <span className="text-2xl font-black text-purple-700">{child.usageStats?.level || 1}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex justify-center gap-4">
                <button
                    onClick={() => setActiveTab('learning')}
                    className={`px-8 py-4 rounded-3xl font-black text-xl transition-all border-b-8 ${activeTab === 'learning'
                        ? 'bg-blue-500 text-white border-blue-700 scale-105 shadow-xl'
                        : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                        }`}
                >
                    🎓 Learning Arcade
                </button>
                <button
                    onClick={() => setActiveTab('talent')}
                    className={`px-8 py-4 rounded-3xl font-black text-xl transition-all border-b-8 ${activeTab === 'talent'
                        ? 'bg-pink-500 text-white border-pink-700 scale-105 shadow-xl'
                        : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                        }`}
                >
                    🎤 Talent Show
                </button>
            </div>

            {/* Main Section - Game Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 px-2">
                {visibleGames.map(game => (
                    <div key={game.id} className="group bg-white rounded-[2.5rem] p-6 shadow-xl border-b-8 border-slate-100 hover:border-blue-300 hover:-translate-y-2 transition-all duration-300 relative overflow-hidden">
                        <div className={`absolute top-0 left-0 w-full h-3 bg-gradient-to-r ${game.color}`} />

                        <div className={`h-32 w-full bg-gradient-to-br ${game.color} rounded-[2rem] mb-6 flex items-center justify-center shadow-inner group-hover:scale-105 transition-transform duration-500`}>
                            <game.icon className="h-16 w-16 text-white drop-shadow-md" strokeWidth={2.5} />
                        </div>

                        <div className="text-center space-y-2 mb-6">
                            <h3 className="text-2xl font-black text-slate-800 leading-tight">{game.title}</h3>
                            <p className="text-slate-500 font-medium text-sm">{game.description}</p>
                        </div>

                        <button
                            onClick={() => handlePlayNow(game.path)}
                            className={`w-full bg-gradient-to-r ${game.color} text-white font-black text-lg py-4 rounded-2xl shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all uppercase tracking-wide`}
                        >
                            Play Now
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ChildDashboard;
