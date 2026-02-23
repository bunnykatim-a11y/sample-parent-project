import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Sun, Star, Trophy, CheckCircle, ThumbsUp } from 'lucide-react';
import useGameSession from '../../../hooks/useGameSession';

const challenges = [
    { text: "Stand like a superhero for 10 seconds!", xp: 50 },
    { text: "Look in the mirror and say 'I am awesome!' 3 times.", xp: 50 },
    { text: "Tell a funny joke to someone nearby.", xp: 50 },
    { text: "Give a high-five to yourself!", xp: 50 },
    { text: "Make a silly face and hold it for 5 seconds.", xp: 50 },
    { text: "Sing the chorus of your favorite song loudly.", xp: 50 },
    { text: "Do a happy dance!", xp: 50 },
    { text: "Compliment someone (or yourself!)", xp: 50 },
    { text: "Take 3 big deep breaths and smile.", xp: 50 },
    { text: "Say one thing you are really good at.", xp: 50 }
];

const ConfidenceChallenge = () => {
    const navigate = useNavigate();
    const { completeSession, childId } = useGameSession('Confidence Builder', 'Talent');
    const [challenge, setChallenge] = useState(challenges[Math.floor(Math.random() * challenges.length)]);
    const [completed, setCompleted] = useState(false);

    const handleComplete = async () => {
        setCompleted(true);
        await completeSession(100, 'Daily Hero', { challenge: challenge.text });
        // Optional: Play sound effect here
    };

    const handleExit = () => {
        navigate('/child-dashboard/' + (childId === 'guest' ? 'guest' : childId));
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-amber-400 to-orange-500 p-6 flex flex-col font-comic">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <button
                    onClick={handleExit}
                    className="bg-white p-3 rounded-full hover:scale-110 transition-transform shadow-lg"
                >
                    <ArrowLeft className="h-8 w-8 text-amber-600" />
                </button>
                <div className="bg-white/20 backdrop-blur px-6 py-2 rounded-2xl border-2 border-white/40">
                    <h1 className="text-3xl font-black text-white drop-shadow-md flex items-center gap-3">
                        <Sun className="h-8 w-8 text-yellow-300 animate-spin-slow" /> Confidence Hero
                    </h1>
                </div>
                <div className="w-14" /> {/* Spacer */}
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col items-center justify-center max-w-4xl mx-auto w-full">
                <div className="bg-white rounded-[3rem] p-10 shadow-2xl w-full text-center relative overflow-hidden border-b-8 border-amber-200">

                    {!completed ? (
                        <div className="space-y-10 animate-fade-in relative z-10">
                            <div className="bg-amber-50 rounded-3xl p-8 border-4 border-amber-100 transform rotate-1 hover:rotate-0 transition-transform duration-500">
                                <h2 className="text-4xl md:text-5xl font-black text-slate-800 leading-tight">
                                    "{challenge.text}"
                                </h2>
                            </div>

                            <button
                                onClick={handleComplete}
                                className="group relative inline-flex items-center justify-center gap-3 bg-gradient-to-r from-green-400 to-emerald-600 text-white font-black text-3xl py-6 px-12 rounded-full shadow-lg hover:shadow-2xl hover:scale-110 transition-all transform hover:-translate-y-1 active:scale-95 active:translate-y-0"
                            >
                                <CheckCircle className="h-10 w-10 group-hover:rotate-12 transition-transform" />
                                I Did It!
                                <div className="absolute inset-0 rounded-full border-4 border-white/30 animate-pulse"></div>
                            </button>

                            <p className="text-slate-400 font-bold text-lg animate-bounce mt-4">
                                You earn <span className="text-amber-500">{challenge.xp} XP</span> for this!
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-8 animate-in zoom-in duration-500">
                            <div className="inline-block p-6 bg-yellow-100 rounded-full animate-bounce">
                                <Trophy className="h-24 w-24 text-yellow-500 drop-shadow-lg" />
                            </div>

                            <div className="space-y-2">
                                <h2 className="text-5xl font-black text-slate-800 tracking-tight">YOU ARE AMAZING!</h2>
                                <p className="text-2xl font-bold text-slate-500">You are improving every day!</p>
                            </div>

                            <div className="flex justify-center gap-4 pt-4">
                                <div className="bg-slate-100 px-6 py-3 rounded-2xl flex flex-col items-center">
                                    <span className="text-slate-400 font-bold text-xs uppercase">Reward</span>
                                    <span className="text-2xl font-black text-amber-500">+100 XP</span>
                                </div>
                                <div className="bg-slate-100 px-6 py-3 rounded-2xl flex flex-col items-center">
                                    <span className="text-slate-400 font-bold text-xs uppercase">Status</span>
                                    <span className="text-2xl font-black text-green-500">HERO</span>
                                </div>
                            </div>

                            <button
                                onClick={handleExit}
                                className="w-full max-w-sm bg-slate-800 text-white font-bold text-xl py-4 rounded-2xl shadow-lg hover:bg-slate-900 transition-colors flex items-center justify-center gap-2 mx-auto"
                            >
                                Back to Dashboard <ThumbsUp className="h-6 w-6" />
                            </button>
                        </div>
                    )}

                    {/* Decorative Background Elements */}
                    <Star className="absolute top-10 left-10 h-16 w-16 text-yellow-100 rotate-12" />
                    <Star className="absolute bottom-10 right-10 h-24 w-24 text-yellow-100 -rotate-12" />
                </div>
            </div>
        </div>
    );
};

export default ConfidenceChallenge;
