import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useGameSession from '../../../hooks/useGameSession';
import { ArrowLeft, Zap, Timer, Trophy, Check, X } from 'lucide-react';

const QuickBrain = () => {
    const navigate = useNavigate();
    const { childId } = useParams();
    const { completeSession } = useGameSession('Quick Brain Challenge');

    const [gameState, setGameState] = useState('menu'); // menu, playing, won
    const [question, setQuestion] = useState(null);
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(60);
    const [streak, setStreak] = useState(0);
    const [feedback, setFeedback] = useState(null);

    useEffect(() => {
        let interval;
        if (gameState === 'playing' && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft(prev => prev - 1);
            }, 1000);
        } else if (gameState === 'playing' && timeLeft === 0) {
            finishGame();
        }
        return () => clearInterval(interval);
    }, [gameState, timeLeft]);

    const startGame = () => {
        setScore(0);
        setTimeLeft(60);
        setStreak(0);
        setFeedback(null);
        setGameState('playing');
        generateQuestion();
    };

    const generateQuestion = () => {
        const types = ['math', 'logic', 'vocab'];
        const type = types[Math.floor(Math.random() * types.length)];
        let q = {};

        if (type === 'math') {
            const op = Math.random() > 0.5 ? '+' : '-';
            const a = Math.floor(Math.random() * 10) + 1;
            const b = Math.floor(Math.random() * 10) + 1;
            const ans = op === '+' ? a + b : a - b;
            const wrong1 = ans + 1;
            const wrong2 = ans - 1;
            const wrong3 = ans + 2;

            q = {
                text: `${a} ${op} ${b} = ?`,
                options: [ans, wrong1, wrong2, wrong3].sort(() => Math.random() - 0.5),
                answer: ans
            };

        } else if (type === 'logic') {
            const items = ['🍎', '🍌', '🍇'];
            const odd = '🚗';
            const options = [...items, odd].sort(() => Math.random() - 0.5);
            q = {
                text: 'Odd one out?',
                options: options,
                answer: odd
            };
        } else {
            // Vocab simple
            const pairs = [
                { w: 'Big', s: 'Huge' }, { w: 'Small', s: 'Tiny' }, { w: 'Happy', s: 'Glad' }, { w: 'Sad', s: 'Unhappy' }
            ];
            const pair = pairs[Math.floor(Math.random() * pairs.length)];
            q = {
                text: `Same as ${pair.w}?`,
                options: [pair.s, 'Blue', 'Run', 'Cat'].sort(() => Math.random() - 0.5),
                answer: pair.s
            };
        }
        setQuestion(q);
    };

    const handleAnswer = (option) => {
        if (feedback) return;

        const isCorrect = option === question.answer;

        if (isCorrect) {
            setFeedback('correct');
            const multiplier = Math.floor(streak / 3) + 1;
            setScore(prev => prev + (10 * multiplier));
            setStreak(prev => prev + 1);
        } else {
            setFeedback('incorrect');
            setStreak(0);
        }

        setTimeout(() => {
            setFeedback(null);
            generateQuestion();
        }, 500); // Fast transition
    };

    const finishGame = async () => {
        setGameState('won');
        await completeSession(score, 'Mixed', {
            streak: streak,
            questionsAnswered: Math.floor(score / 10) // Approx
        });
    };

    const handleExit = () => navigate(`/child-dashboard/${childId}`);

    if (gameState === 'menu') {
        return (
            <div className="min-h-screen bg-yellow-50 p-4 font-comic flex flex-col items-center justify-center space-y-8 animate-fade-in">
                <button onClick={handleExit} className="absolute top-4 left-4 p-2 bg-white rounded-full shadow-sm hover:bg-slate-100">
                    <ArrowLeft className="h-6 w-6 text-slate-600" />
                </button>
                <div className="text-center">
                    <Zap className="h-24 w-24 text-yellow-500 mx-auto mb-4 animate-pulse" />
                    <h1 className="text-4xl font-black text-yellow-500 tracking-wide drop-shadow-sm">Quick Brain ⚡</h1>
                    <p className="text-yellow-600 font-bold text-xl mt-2">How fast can you think?</p>
                </div>

                <button
                    onClick={startGame}
                    className="bg-yellow-400 hover:bg-yellow-500 text-white p-6 rounded-[2rem] shadow-xl border-b-8 border-yellow-600 hover:-translate-y-2 transition-all font-black text-2xl px-12"
                >
                    Start (60s)
                </button>
            </div>
        );
    }

    if (gameState === 'won') {
        return (
            <div className="min-h-screen bg-yellow-50 p-4 font-comic flex flex-col items-center justify-center space-y-8 animate-fade-in">
                <Trophy className="h-32 w-32 text-yellow-500 animate-bounce" />
                <h1 className="text-5xl font-black text-yellow-600 drop-shadow-sm">Time's Up! ⏰</h1>

                <div className="bg-white p-8 rounded-[2rem] shadow-xl text-center space-y-4 max-w-md w-full">
                    <div className="text-4xl font-black text-slate-700">{score} Points</div>
                    <p className="text-slate-500 font-bold">Great mental workout!</p>
                </div>

                <div className="flex gap-4">
                    <button onClick={startGame} className="bg-yellow-400 text-white px-8 py-4 rounded-2xl font-black text-xl shadow-lg hover:bg-yellow-500 transition-colors">
                        Try Again
                    </button>
                    <button onClick={handleExit} className="bg-white text-slate-400 px-8 py-4 rounded-2xl font-bold text-xl hover:bg-slate-50 transition-colors">
                        Exit
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-yellow-50 p-4 font-comic flex flex-col items-center pt-8">
            <div className="w-full max-w-2xl flex justify-between items-center mb-8">
                <button onClick={() => setGameState('menu')} className="p-2 bg-white rounded-full shadow-sm hover:bg-slate-100">
                    <ArrowLeft className="h-6 w-6 text-slate-600" />
                </button>

                <div className="flex items-center gap-4">
                    <div className="bg-red-100 px-4 py-2 rounded-full border-2 border-red-300 flex items-center gap-2">
                        <Timer className="text-red-500 h-6 w-6" />
                        <span className={`text-2xl font-black ${timeLeft < 10 ? 'text-red-600 animate-pulse' : 'text-red-400'}`}>{timeLeft}s</span>
                    </div>
                    <div className="bg-white px-6 py-2 rounded-full border-2 border-yellow-200 flex items-center gap-2 shadow-sm">
                        <Zap className="text-yellow-500 h-6 w-6 fill-yellow-500" />
                        <span className="text-2xl font-black text-slate-700">{score}</span>
                    </div>
                </div>
            </div>

            <div className="w-full max-w-2xl">
                <div className="bg-white rounded-[3rem] p-8 md:p-12 shadow-xl border-b-8 border-yellow-300 relative min-h-[400px] flex flex-col justify-center">

                    {streak > 2 && (
                        <div className="absolute top-4 right-8 bg-orange-100 text-orange-600 px-3 py-1 rounded-full font-black animate-bounce">
                            {streak}x Streak! 🔥
                        </div>
                    )}

                    <div className="text-center mb-12">
                        <h2 className="text-5xl font-black text-slate-800 tracking-wide">
                            {question?.text}
                        </h2>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        {question?.options.map((opt, i) => {
                            let statusClass = 'bg-slate-50 text-slate-700 hover:bg-yellow-50 border-slate-100';
                            if (feedback === 'correct' && opt === question.answer) statusClass = 'bg-green-100 text-green-700 border-green-500';
                            if (feedback === 'incorrect' && opt !== question.answer) statusClass = 'opacity-50';
                            if (feedback === 'incorrect' && opt === question.answer) statusClass = 'bg-green-100 text-green-700 border-green-500'; // Show correct answer

                            return (
                                <button
                                    key={i}
                                    onClick={() => handleAnswer(opt)}
                                    disabled={!!feedback}
                                    className={`p-6 rounded-2xl border-4 text-3xl font-bold transition-all transform active:scale-95 ${statusClass}`}
                                >
                                    {opt}
                                </button>
                            );
                        })}
                    </div>

                    {feedback === 'correct' && (
                        <div className="absolute inset-0 bg-green-500/10 backdrop-blur-sm rounded-[3rem] flex items-center justify-center animate-in zoom-in duration-200">
                            <Check className="h-32 w-32 text-green-500 drop-shadow-md" />
                        </div>
                    )}
                    {feedback === 'incorrect' && (
                        <div className="absolute inset-0 bg-red-500/10 backdrop-blur-sm rounded-[3rem] flex items-center justify-center animate-in zoom-in duration-200">
                            <X className="h-32 w-32 text-red-500 drop-shadow-md" />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default QuickBrain;
