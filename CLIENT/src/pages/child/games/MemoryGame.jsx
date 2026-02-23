import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useGameSession from '../../../hooks/useGameSession';
import { ArrowLeft, RefreshCw, Trophy, Star } from 'lucide-react';

const themes = {
    animals: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮'],
    fruits: ['🍎', '🍌', '🍇', '🍉', '🍓', '🍒', '🍑', '🍍', '🥝', '🥑', '🌽', '🥕'],
    space: ['🚀', '🛸', '🌍', '🌙', '⭐', '☄️', '👨‍🚀', '📡', '👽', '🪐', '🌌', '🔭'],
    sports: ['⚽', '🏀', '🏈', '⚾', '🎾', '🏐', '🏉', '🎱', '🏓', '🏸', '🏒', '🥊']
};

const levels = [
    { id: 'easy', label: 'Easy (4x3)', pairs: 6, grid: 'grid-cols-3' },
    { id: 'medium', label: 'Medium (4x4)', pairs: 8, grid: 'grid-cols-4' },
    { id: 'hard', label: 'Hard (6x4)', pairs: 12, grid: 'grid-cols-4 md:grid-cols-6' }
];

const MemoryMatch = () => {
    const navigate = useNavigate();
    const { childId } = useParams();
    const { completeSession } = useGameSession('Memory Match');

    const [gameState, setGameState] = useState('menu'); // menu, playing, won
    const [level, setLevel] = useState(null);
    const [theme, setTheme] = useState('animals');
    const [cards, setCards] = useState([]);
    const [flipped, setFlipped] = useState([]);
    const [matched, setMatched] = useState([]);
    const [moves, setMoves] = useState(0);

    useEffect(() => {
        if (gameState === 'playing' && matched.length === cards.length && cards.length > 0) {
            handleWin();
        }
    }, [matched]);

    const startGame = (lvl) => {
        setLevel(lvl);
        setMoves(0);
        setFlipped([]);
        setMatched([]);
        setGameState('playing');

        const items = themes[theme].slice(0, lvl.pairs);
        const deck = [...items, ...items]
            .sort(() => Math.random() - 0.5)
            .map((emoji, index) => ({ id: index, emoji }));

        setCards(deck);
    };

    const handleCardClick = (index) => {
        // Prevent clicking if already flipped, matched, or if 2 cards already open
        if (flipped.includes(index) || matched.includes(index) || flipped.length >= 2) return;

        const newFlipped = [...flipped, index];
        setFlipped(newFlipped);

        if (newFlipped.length === 2) {
            setMoves(prev => prev + 1);
            const [firstIndex, secondIndex] = newFlipped;
            if (cards[firstIndex].emoji === cards[secondIndex].emoji) {
                setMatched(prev => [...prev, firstIndex, secondIndex]);
                setFlipped([]);
            } else {
                setTimeout(() => setFlipped([]), 1000);
            }
        }
    };

    const handleWin = async () => {
        setGameState('won');
        const score = Math.max(100 - moves * 2, 10); // Simple score calc
        await completeSession(score, level.label, {
            theme,
            moves,
            pairs: level.pairs
        });
    };

    const handleExit = () => navigate(`/child-dashboard/${childId}`);

    if (gameState === 'menu') {
        return (
            <div className="min-h-screen bg-green-50 p-4 font-comic flex flex-col items-center justify-center space-y-8 animate-fade-in">
                <button onClick={handleExit} className="absolute top-4 left-4 p-2 bg-white rounded-full shadow-sm hover:bg-slate-100">
                    <ArrowLeft className="h-6 w-6 text-slate-600" />
                </button>

                <h1 className="text-4xl font-black text-green-600 uppercase tracking-widest drop-shadow-sm">🧠 Memory Match</h1>

                <div className="w-full max-w-md bg-white rounded-[2rem] p-8 shadow-xl border-b-8 border-green-200">
                    <h3 className="text-xl font-bold text-slate-700 mb-4 text-center">Select Theme</h3>
                    <div className="grid grid-cols-2 gap-4 mb-8">
                        {Object.keys(themes).map(t => (
                            <button
                                key={t}
                                onClick={() => setTheme(t)}
                                className={`p-4 rounded-xl border-4 font-bold capitalize transition-all ${theme === t ? 'border-green-400 bg-green-50 text-green-700 scale-105' : 'border-slate-100 text-slate-400 hover:border-green-200'}`}
                            >
                                {t} {themes[t][0]}
                            </button>
                        ))}
                    </div>

                    <h3 className="text-xl font-bold text-slate-700 mb-4 text-center">Select Level</h3>
                    <div className="space-y-4">
                        {levels.map(l => (
                            <button
                                key={l.id}
                                onClick={() => startGame(l)}
                                className="w-full p-4 bg-green-500 hover:bg-green-600 text-white rounded-xl font-black text-lg shadow-lg shadow-green-500/30 transform active:scale-95 transition-all"
                            >
                                {l.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-green-50 p-4 font-comic flex flex-col items-center pt-8">
            <div className="w-full max-w-4xl flex justify-between items-center mb-8">
                <button onClick={() => setGameState('menu')} className="p-2 bg-white rounded-full shadow-sm hover:bg-slate-100">
                    <ArrowLeft className="h-6 w-6 text-slate-600" />
                </button>
                <div className="bg-white px-6 py-2 rounded-full shadow-sm border-2 border-green-100 flex gap-4">
                    <span className="font-bold text-slate-600">Moves: {moves}</span>
                    <span className="font-bold text-green-600">Pairs: {matched.length / 2} / {level.pairs}</span>
                </div>
                <button onClick={() => startGame(level)} className="p-2 bg-white rounded-full shadow-sm hover:bg-slate-100">
                    <RefreshCw className="h-6 w-6 text-slate-600" />
                </button>
            </div>

            {gameState === 'won' ? (
                <div className="flex flex-col items-center justify-center animate-in zoom-in duration-500">
                    <Trophy className="h-32 w-32 text-yellow-400 mb-6 animate-bounce" />
                    <h1 className="text-5xl font-black text-green-600 mb-4 drop-shadow-sm">You Won! 🎉</h1>
                    <div className="bg-white p-8 rounded-[2rem] shadow-xl text-center space-y-4 mb-8">
                        <div className="flex items-center justify-center gap-2 text-2xl font-bold text-slate-700">
                            <Star className="h-8 w-8 text-yellow-400 fill-yellow-400" />
                            {Math.max(100 - moves * 2, 10)} Points
                        </div>
                        <p className="text-slate-500 font-bold">Total Moves: {moves}</p>
                    </div>
                    <button
                        onClick={() => setGameState('menu')}
                        className="bg-green-500 text-white px-12 py-4 rounded-full font-black text-xl shadow-lg hover:scale-105 transition-transform"
                    >
                        Play Again
                    </button>
                </div>
            ) : (
                <div className={`grid ${level.grid} gap-4 w-full max-w-4xl mx-auto pb-10`}>
                    {cards.map((card, index) => (
                        <div
                            key={index}
                            onClick={() => handleCardClick(index)}
                            className="aspect-square perspective-1000 cursor-pointer group"
                        >
                            <div className={`relative w-full h-full transition-all duration-500 transform-style-3d ${flipped.includes(index) || matched.includes(index) ? 'rotate-y-180' : ''}`}>
                                {/* Front (Card Back) */}
                                <div className="absolute w-full h-full backface-hidden bg-white rounded-2xl border-4 border-green-200 shadow-md flex items-center justify-center group-hover:-translate-y-1 transition-transform">
                                    <span className="text-4xl opacity-20">❓</span>
                                </div>
                                {/* Back (Face) */}
                                <div className="absolute w-full h-full backface-hidden bg-green-100 rounded-2xl border-4 border-green-400 shadow-inner flex items-center justify-center rotate-y-180">
                                    <span className="text-5xl md:text-6xl animate-pop">{card.emoji}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MemoryMatch;
