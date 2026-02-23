import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useGameSession from '../../../hooks/useGameSession';
import { Star, Trophy, XCircle } from 'lucide-react';

const MathGame = () => {
    const navigate = useNavigate();
    const { childId } = useParams();
    const { completeSession } = useGameSession('Math Challenge');
    const [score, setScore] = useState(0);
    const [question, setQuestion] = useState(generateQuestion());
    const [answer, setAnswer] = useState('');
    const [feedback, setFeedback] = useState('');

    function generateQuestion() {
        const op = Math.random() > 0.5 ? '+' : '-';
        const a = Math.floor(Math.random() * 20) + 1;
        const b = Math.floor(Math.random() * 20) + 1;
        return { text: `${a} ${op} ${b}`, val: op === '+' ? a + b : a - b };
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        const numAns = Number(answer);

        if (numAns === question.val) {
            setScore(prev => prev + 10);
            setFeedback('awesome');
            // Log success implicitly via score accumulation or detailed log if needed?
            // User requirement: "Each game must call api.post('/analytics/log') on completion/exit."
            // But here we are just playing rounds. We should log when they QUIT.
        } else {
            setFeedback('oops');
        }

        setTimeout(() => {
            setAnswer('');
            setFeedback('');
            setQuestion(generateQuestion());
        }, 1500);
    };

    const handleExit = async () => {
        await completeSession(score, 'Standard', { questionsAnswered: score / 10 });
        navigate(`/child-dashboard/${childId}`);
    };

    return (
        <div className="max-w-2xl mx-auto space-y-8 animate-fade-in">
            <div className="text-center">
                <h1 className="text-4xl font-black text-blue-500 mb-2 tracking-wide drop-shadow-sm">Math Challenge</h1>
                <p className="text-xl text-blue-400 font-bold">Solve the puzzle to win stars!</p>
            </div>

            <div className="bg-white rounded-[3rem] p-12 shadow-xl border-b-8 border-blue-200 relative overflow-hidden">
                {/* Score Badge */}
                <div className="absolute top-6 right-6 bg-yellow-100 px-4 py-2 rounded-full border-2 border-yellow-300 flex items-center gap-2 transform rotate-3">
                    <Star className="text-yellow-500 fill-yellow-500 animate-spin-slow" />
                    <span className="text-2xl font-black text-yellow-600">{score}</span>
                </div>

                <div className="text-center py-8">
                    <div className="inline-block bg-blue-50 px-12 py-6 rounded-3xl border-4 border-blue-100 mb-8">
                        <span className="text-7xl font-black text-slate-800 font-mono tracking-wider">
                            {question.text} = ?
                        </span>
                    </div>

                    <form onSubmit={handleSubmit} className="flex flex-col items-center gap-6">
                        <input
                            type="number"
                            value={answer}
                            onChange={(e) => setAnswer(e.target.value)}
                            className="text-center text-5xl font-black w-40 h-24 rounded-3xl border-4 border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none text-blue-600 placeholder-blue-200 transition-all"
                            autoFocus
                            placeholder="#"
                            disabled={!!feedback}
                        />
                        <button
                            type="submit"
                            disabled={!answer || !!feedback}
                            className="bg-green-500 hover:bg-green-600 text-white text-2xl font-black py-4 px-16 rounded-full shadow-lg shadow-green-500/30 transform active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 hover:-translate-y-1"
                        >
                            Check Answer!
                        </button>
                    </form>
                </div>

                {feedback === 'awesome' && (
                    <div className="absolute inset-0 bg-green-500/90 backdrop-blur-sm flex flex-col items-center justify-center animate-in zoom-in duration-300 rounded-[3rem]">
                        <Trophy className="h-24 w-24 text-yellow-300 mb-4 animate-bounce" />
                        <h2 className="text-5xl font-black text-white drop-shadow-md">Correct! 🎉</h2>
                        <p className="text-white/90 text-xl font-bold mt-2">+10 Points</p>
                    </div>
                )}

                {feedback === 'oops' && (
                    <div className="absolute inset-0 bg-red-500/90 backdrop-blur-sm flex flex-col items-center justify-center animate-in zoom-in duration-300 rounded-[3rem]">
                        <XCircle className="h-24 w-24 text-white mb-4 animate-pulse" />
                        <h2 className="text-5xl font-black text-white drop-shadow-md">Oops! 😅</h2>
                        <p className="text-white/90 text-xl font-bold mt-2">Try again next time!</p>
                    </div>
                )}
            </div>

            <div className="text-center">
                <button onClick={handleExit} className="text-slate-400 hover:text-slate-600 font-bold text-lg underline hover:no-underline transition-all">
                    Quit Game
                </button>
            </div>
        </div>
    );
};

export default MathGame;
