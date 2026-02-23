import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Shuffle, Sparkles, Check, Play, SkipForward } from 'lucide-react';
import useGameSession from '../../../hooks/useGameSession';

const tasks = [
    { type: 'Act', text: "Act like a monkey for 10 seconds!", color: 'bg-orange-100 text-orange-600 border-orange-200' },
    { type: 'Sing', text: "Sing 'Happy Birthday' in a funny voice!", color: 'bg-pink-100 text-pink-600 border-pink-200' },
    { type: 'Dance', text: "Do the robot dance!", color: 'bg-purple-100 text-purple-600 border-purple-200' },
    { type: 'Sound', text: "Make the sound of a train!", color: 'bg-blue-100 text-blue-600 border-blue-200' },
    { type: 'Act', text: "Walk like a penguin across the room.", color: 'bg-indigo-100 text-indigo-600 border-indigo-200' },
    { type: 'Sing', text: "Hum your favorite song.", color: 'bg-red-100 text-red-600 border-red-200' },
    { type: 'Dance', text: "Wiggle your whole body!", color: 'bg-green-100 text-green-600 border-green-200' },
    { type: 'Sound', text: "Laugh like a villain (Muahaha!)", color: 'bg-yellow-100 text-yellow-600 border-yellow-200' },
];

const TalentRoulette = () => {
    const navigate = useNavigate();
    const { completeSession, childId } = useGameSession('Talent Roulette', 'Talent');
    const [currentTask, setCurrentTask] = useState(null);
    const [isSpinning, setIsSpinning] = useState(false);
    const [completedCount, setCompletedCount] = useState(0);

    const handleSpin = () => {
        if (isSpinning) return;
        setIsSpinning(true);
        setCurrentTask(null);

        // Simulate spinning effect
        let count = 0;
        const interval = setInterval(() => {
            setCurrentTask(tasks[Math.floor(Math.random() * tasks.length)]);
            count++;
            if (count > 20) {
                clearInterval(interval);
                setIsSpinning(false);
                const finalTask = tasks[Math.floor(Math.random() * tasks.length)];
                setCurrentTask(finalTask);
            }
        }, 100);
    };

    const handleComplete = () => {
        setCompletedCount(prev => prev + 1);
        setCurrentTask(null);
    };

    const handleExit = async () => {
        await completeSession(completedCount * 50, 'Roulette Player', { tasksCompleted: completedCount });
        navigate('/child-dashboard/' + (childId === 'guest' ? 'guest' : childId));
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-400 to-emerald-600 p-6 flex flex-col font-comic">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <button
                    onClick={handleExit}
                    className="bg-white p-3 rounded-full hover:scale-110 transition-transform shadow-lg"
                >
                    <ArrowLeft className="h-8 w-8 text-emerald-600" />
                </button>
                <div className="bg-white/20 backdrop-blur px-6 py-2 rounded-2xl border-2 border-white/40">
                    <h1 className="text-3xl font-black text-white drop-shadow-md flex items-center gap-3">
                        <Shuffle className="h-8 w-8 text-green-200" /> Talent Roulette
                    </h1>
                </div>
                <div className="bg-white/20 backdrop-blur px-4 py-2 rounded-xl border border-white/30 text-white font-bold">
                    Score: {completedCount * 50} XP
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col items-center justify-center max-w-3xl mx-auto w-full">
                <div className="bg-white rounded-[3rem] p-10 shadow-2xl w-full text-center relative border-b-8 border-green-200 min-h-[500px] flex flex-col justify-center">

                    {!currentTask && !isSpinning ? (
                        <div className="space-y-8 animate-fade-in">
                            <div className="bg-green-50 p-10 rounded-full inline-block mb-4 animate-bounce">
                                <Shuffle className="h-32 w-32 text-green-500" />
                            </div>
                            <h2 className="text-4xl font-black text-slate-800">Ready to Spin?</h2>
                            <p className="text-xl text-slate-500 font-medium">Get a random fun challenge!</p>

                            <button
                                onClick={handleSpin}
                                className="bg-gradient-to-r from-green-500 to-emerald-600 text-white font-black text-3xl py-5 px-16 rounded-full shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all"
                            >
                                SPIN THE WHEEL!
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-8">
                            {/* Task Display */}
                            <div className={`transform transition-all duration-300 ${isSpinning ? 'scale-90 opacity-70 blur-sm' : 'scale-100 opacity-100'}`}>
                                {currentTask && (
                                    <div className={`p-12 rounded-[2rem] border-4 ${currentTask.color} shadow-lg relative`}>
                                        <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-white px-6 py-2 rounded-full shadow-md font-black text-slate-700 uppercase tracking-widest border-2 border-slate-100">
                                            {currentTask.type} Challenge
                                        </div>
                                        <h2 className="text-4xl md:text-5xl font-black leading-tight mt-4">
                                            {currentTask.text}
                                        </h2>
                                    </div>
                                )}
                            </div>

                            {!isSpinning && (
                                <div className="flex gap-4 justify-center animate-in slide-in-from-bottom-8">
                                    <button
                                        onClick={handleComplete}
                                        className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold py-4 px-10 rounded-2xl shadow-lg transition-all hover:-translate-y-1"
                                    >
                                        <Check className="h-6 w-6" /> I Did It!
                                    </button>
                                    <button
                                        onClick={handleSpin}
                                        className="flex items-center gap-2 bg-slate-200 hover:bg-slate-300 text-slate-600 font-bold py-4 px-8 rounded-2xl shadow-md transition-all"
                                    >
                                        Skip <SkipForward className="h-6 w-6" />
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TalentRoulette;
