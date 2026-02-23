import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useGameSession from '../../../hooks/useGameSession';
import { ArrowLeft, Puzzle, Star, CheckCircle, HelpCircle } from 'lucide-react';

const puzzles = [
    // Patterns
    {
        id: 1,
        type: 'pattern',
        question: 'What comes next?',
        sequence: ['🔴', '🔵', '🔴', '?'],
        options: ['🔴', '🔵', '🟢', '🟡'],
        answer: '🔵',
        level: 'Easy'
    },
    {
        id: 2,
        type: 'pattern',
        question: 'Complete the pattern!',
        sequence: ['△', 'O', '△', 'O', '?'],
        options: ['△', 'O', '□', '☆'],
        answer: '△',
        level: 'Easy'
    },
    {
        id: 3,
        type: 'pattern',
        question: 'What is missing?',
        sequence: ['1', '2', '3', '4', '?'],
        options: ['1', '6', '5', '4'],
        answer: '5',
        level: 'Medium'
    },
    // Logic Riddles
    {
        id: 4,
        type: 'riddle',
        question: 'I have 4 legs and I bark. Who am I?',
        options: ['Cat', 'Dog', 'Bird', 'Fish'],
        answer: 'Dog',
        level: 'Easy'
    },
    {
        id: 5,
        type: 'riddle',
        question: 'I come down but never go up. What am I?',
        options: ['Rain', 'Balloon', 'Bird', 'Smoke'],
        answer: 'Rain',
        level: 'Medium'
    },
    {
        id: 6,
        type: 'riddle',
        question: 'I have a face and two hands, but no arms or legs. What am I?',
        options: ['Clock', 'Robot', 'Doll', 'Monkey'],
        answer: 'Clock',
        level: 'Hard'
    }
];

const PuzzleLogic = () => {
    const navigate = useNavigate();
    const { childId } = useParams();
    const { completeSession } = useGameSession('Puzzle Logic');

    const [gameState, setGameState] = useState('menu');
    const [currentPuzzleIndex, setCurrentPuzzleIndex] = useState(0);
    const [activePuzzles, setActivePuzzles] = useState([]);
    const [score, setScore] = useState(0);
    const [feedback, setFeedback] = useState(null);

    const startGame = () => {
        setScore(0);
        setCurrentPuzzleIndex(0);
        // Shuffle puzzles
        setActivePuzzles([...puzzles].sort(() => Math.random() - 0.5));
        setGameState('playing');
    };

    const handleOptionClick = (option) => {
        if (feedback) return;

        const puzzle = activePuzzles[currentPuzzleIndex];
        const isCorrect = option === puzzle.answer;

        if (isCorrect) {
            setFeedback('correct');
            setScore(prev => prev + 10);
        } else {
            setFeedback('incorrect');
        }

        setTimeout(() => {
            setFeedback(null);
            if (currentPuzzleIndex < activePuzzles.length - 1) {
                setCurrentPuzzleIndex(prev => prev + 1);
            } else {
                finishGame();
            }
        }, 1500);
    };

    const finishGame = async () => {
        setGameState('won');
        await completeSession(score, 'Mixed', {
            puzzlesSolved: score / 10,
            totalPuzzles: activePuzzles.length
        });
    };

    const handleExit = () => navigate(`/child-dashboard/${childId}`);

    if (gameState === 'menu') {
        return (
            <div className="min-h-screen bg-red-50 p-4 font-comic flex flex-col items-center justify-center space-y-8 animate-fade-in">
                <button onClick={handleExit} className="absolute top-4 left-4 p-2 bg-white rounded-full shadow-sm hover:bg-slate-100">
                    <ArrowLeft className="h-6 w-6 text-slate-600" />
                </button>
                <div className="text-center">
                    <Puzzle className="h-24 w-24 text-red-500 mx-auto mb-4 animate-bounce" />
                    <h1 className="text-4xl font-black text-red-500 tracking-wide drop-shadow-sm">Logic Puzzles 🧩</h1>
                    <p className="text-red-400 font-bold text-xl mt-2">Test your brain power!</p>
                </div>

                <button
                    onClick={startGame}
                    className="bg-red-500 hover:bg-red-600 text-white p-6 rounded-[2rem] shadow-xl border-b-8 border-red-700 hover:-translate-y-2 transition-all font-black text-2xl px-12"
                >
                    Start Puzzles
                </button>
            </div>
        );
    }

    if (gameState === 'won') {
        return (
            <div className="min-h-screen bg-red-50 p-4 font-comic flex flex-col items-center justify-center space-y-8 animate-fade-in">
                <Star className="h-24 w-24 text-yellow-400 animate-spin-slow" />
                <h1 className="text-5xl font-black text-red-500 drop-shadow-sm">Brainiac! 🧠</h1>

                <div className="bg-white p-8 rounded-[2rem] shadow-xl text-center space-y-4 max-w-md w-full">
                    <div className="text-3xl font-black text-slate-700">{score} Points</div>
                    <p className="text-slate-500 font-bold">You solved {score / 10} puzzles correctly!</p>
                </div>

                <div className="flex gap-4">
                    <button onClick={startGame} className="bg-red-500 text-white px-8 py-4 rounded-2xl font-black text-xl shadow-lg hover:bg-red-600 transition-colors">
                        Play Again
                    </button>
                    <button onClick={handleExit} className="bg-white text-slate-400 px-8 py-4 rounded-2xl font-bold text-xl hover:bg-slate-50 transition-colors">
                        Exit
                    </button>
                </div>
            </div>
        );
    }

    const puzzle = activePuzzles[currentPuzzleIndex];

    return (
        <div className="min-h-screen bg-red-50 p-4 font-comic flex flex-col items-center pt-8">
            <div className="w-full max-w-2xl flex justify-between items-center mb-12">
                <button onClick={() => setGameState('menu')} className="p-2 bg-white rounded-full shadow-sm hover:bg-slate-100">
                    <ArrowLeft className="h-6 w-6 text-slate-600" />
                </button>
                <div className="bg-yellow-100 px-6 py-2 rounded-full border-2 border-yellow-300 flex items-center gap-2">
                    <Star className="text-yellow-500 fill-yellow-500 h-6 w-6" />
                    <span className="text-2xl font-black text-yellow-600">{score}</span>
                </div>
            </div>

            <div className="w-full max-w-2xl">
                <div className="bg-white rounded-[3rem] p-8 md:p-12 shadow-xl border-b-8 border-red-200 relative min-h-[400px] flex flex-col">
                    <div className="text-center mb-8 flex-1">
                        <span className="inline-block px-4 py-1 bg-red-100 text-red-600 rounded-full text-sm font-bold mb-4">
                            Puzzle {currentPuzzleIndex + 1} of {activePuzzles.length}
                        </span>

                        <h2 className="text-2xl font-bold text-slate-500 mb-2">{puzzle.question}</h2>

                        {puzzle.type === 'pattern' && (
                            <div className="flex justify-center gap-4 my-8">
                                {puzzle.sequence.map((item, i) => (
                                    <div key={i} className={`text-4xl md:text-6xl ${item === '?' ? 'animate-bounce text-red-500 font-black' : ''}`}>
                                        {item}
                                    </div>
                                ))}
                            </div>
                        )}

                        {puzzle.type === 'riddle' && (
                            <div className="bg-red-50 p-6 rounded-2xl my-6">
                                <HelpCircle className="h-12 w-12 text-red-300 mx-auto mb-2" />
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        {puzzle.options.map(opt => {
                            let statusClass = 'bg-slate-100 text-slate-700 hover:bg-red-100 hover:text-red-700';
                            if (feedback) {
                                if (opt === puzzle.answer) statusClass = 'bg-green-100 text-green-700 border-green-500';
                                else if (feedback === 'incorrect') statusClass = 'opacity-50';
                            }

                            return (
                                <button
                                    key={opt}
                                    onClick={() => handleOptionClick(opt)}
                                    disabled={!!feedback}
                                    className={`p-4 rounded-xl font-bold text-xl border-b-4 border-transparent transition-all active:scale-95 ${statusClass}`}
                                >
                                    {opt}
                                </button>
                            );
                        })}
                    </div>

                    {feedback === 'correct' && (
                        <div className="absolute inset-0 bg-green-500/20 backdrop-blur-sm rounded-[3rem] flex items-center justify-center animate-in zoom-in">
                            <CheckCircle className="h-32 w-32 text-green-500 drop-shadow-md" />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PuzzleLogic;
