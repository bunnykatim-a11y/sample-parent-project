import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useGameSession from '../../../hooks/useGameSession';
import { ArrowLeft, Clock, Medal, Sprout } from 'lucide-react';

const FocusTimer = () => {
    const navigate = useNavigate();
    const { childId } = useParams();
    const { completeSession } = useGameSession('Focus Timer Challenge');

    const [gameState, setGameState] = useState('menu'); // menu, focusing, complete
    const [duration, setDuration] = useState(5); // minutes
    const [timeLeft, setTimeLeft] = useState(0);
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        let interval;
        if (gameState === 'focusing' && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft(prev => {
                    const newTime = prev - 1;
                    setProgress(((duration * 60 - newTime) / (duration * 60)) * 100);
                    return newTime;
                });
            }, 1000);
        } else if (gameState === 'focusing' && timeLeft === 0) {
            finishSession();
        }
        return () => clearInterval(interval);
    }, [gameState, timeLeft, duration]);

    const startFocus = (mins) => {
        setDuration(mins);
        setTimeLeft(mins * 60);
        setProgress(0);
        setGameState('focusing');
    };

    const finishSession = async () => {
        setGameState('complete');
        await completeSession(duration * 10, `${duration} Minutes`, {
            completed: true
        });
    };

    const handleExit = () => navigate(`/child-dashboard/${childId}`);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    if (gameState === 'menu') {
        return (
            <div className="min-h-screen bg-teal-50 p-4 font-comic flex flex-col items-center justify-center space-y-8 animate-fade-in">
                <button onClick={handleExit} className="absolute top-4 left-4 p-2 bg-white rounded-full shadow-sm hover:bg-slate-100">
                    <ArrowLeft className="h-6 w-6 text-slate-600" />
                </button>
                <div className="text-center">
                    <Clock className="h-24 w-24 text-teal-500 mx-auto mb-4 animate-bounce" />
                    <h1 className="text-4xl font-black text-teal-500 tracking-wide drop-shadow-sm">Focus Challenge 🧘</h1>
                    <p className="text-teal-400 font-bold text-xl mt-2">Grow your focus tree!</p>
                </div>

                <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
                    {[5, 10, 15, 20].map(mins => (
                        <button
                            key={mins}
                            onClick={() => startFocus(mins)}
                            className="bg-white p-6 rounded-[2rem] shadow-xl border-b-8 border-teal-200 hover:-translate-y-2 hover:border-teal-400 transition-all font-black text-2xl text-slate-700"
                        >
                            {mins} Mins
                        </button>
                    ))}
                </div>
            </div>
        );
    }

    if (gameState === 'complete') {
        return (
            <div className="min-h-screen bg-teal-50 p-4 font-comic flex flex-col items-center justify-center space-y-8 animate-fade-in">
                <Medal className="h-32 w-32 text-yellow-400 animate-bounce" />
                <h1 className="text-5xl font-black text-teal-600 drop-shadow-sm">Focus Master! 🏆</h1>

                <div className="bg-white p-8 rounded-[2rem] shadow-xl text-center space-y-4 max-w-md w-full">
                    <p className="text-slate-500 font-bold text-xl">You focused for {duration} minutes!</p>
                    <div className="inline-block p-4 bg-green-100 rounded-full">
                        <Sprout className="h-12 w-12 text-green-600" />
                    </div>
                </div>

                <div className="flex gap-4">
                    <button onClick={() => setGameState('menu')} className="bg-teal-500 text-white px-8 py-4 rounded-2xl font-black text-xl shadow-lg hover:bg-teal-600 transition-colors">
                        Focus Again
                    </button>
                    <button onClick={handleExit} className="bg-white text-slate-400 px-8 py-4 rounded-2xl font-bold text-xl hover:bg-slate-50 transition-colors">
                        Exit
                    </button>
                </div>
            </div>
        );
    }

    // Focusing State
    return (
        <div className="min-h-screen bg-teal-50 p-4 font-comic flex flex-col items-center justify-center space-y-12">
            <div className="relative h-64 w-64 flex items-center justify-center">
                {/* Circular Progress (Simple CSS Conic Gradient approximation or SVG) */}
                <div className="absolute inset-0 rounded-full border-[20px] border-white shadow-inner"></div>
                <svg className="absolute inset-0 transform -rotate-90 pointer-events-none" width="256" height="256">
                    <circle
                        cx="128"
                        cy="128"
                        r="108"
                        stroke="#14b8a6"
                        strokeWidth="20"
                        fill="none"
                        strokeDasharray="678"
                        strokeDashoffset={678 - (678 * progress) / 100}
                        strokeLinecap="round"
                        className="transition-all duration-1000 ease-linear"
                    />
                </svg>

                <div className="text-center z-10">
                    <span className="text-5xl font-black text-teal-600 block">{formatTime(timeLeft)}</span>
                    <span className="text-teal-400 font-bold uppercase tracking-widest text-sm">Remaining</span>
                </div>
            </div>

            <div className="text-center space-y-4">
                <div className="bg-white px-8 py-4 rounded-2xl shadow-lg inline-flex items-center gap-3 animate-pulse">
                    <Sprout className={`h-8 w-8 text-green-500 transition-all duration-[60000ms] ${progress > 50 ? 'scale-125' : 'scale-100'}`} />
                    <span className="font-bold text-slate-600">Your tree is growing...</span>
                </div>
                <p className="text-teal-800/60 font-medium">Keep this tab open and focus on your task!</p>
            </div>

            <button onClick={() => setGameState('menu')} className="text-slate-400 font-bold hover:text-red-400 transition-colors">
                Give Up
            </button>
        </div>
    );
};

export default FocusTimer;
