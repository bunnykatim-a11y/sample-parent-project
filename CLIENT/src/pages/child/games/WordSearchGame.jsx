import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useGameSession from '../../../hooks/useGameSession';
import { ArrowLeft, Search, Star, CheckCircle } from 'lucide-react';

const gridSize = 8;
const wordsToFind = ['LION', 'TIGER', 'BEAR', 'ZEBRA', 'CAT'];
// Simple static 8x8 grid containing the words
const fixedGrid = [
    ['L', 'I', 'O', 'N', 'X', 'Y', 'Z', 'A'],
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I'],
    ['Z', 'E', 'B', 'R', 'A', 'S', 'D', 'F'],
    ['G', 'H', 'J', 'K', 'L', 'C', 'A', 'T'],
    ['B', 'E', 'A', 'R', 'V', 'B', 'N', 'M'],
    ['T', 'I', 'G', 'E', 'R', 'O', 'P', 'Q'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K'],
    ['L', 'Z', 'X', 'C', 'V', 'B', 'N', 'M']
];

const WordSearch = () => {
    const navigate = useNavigate();
    const { childId } = useParams();
    const { completeSession } = useGameSession('Word Search');

    const [gameState, setGameState] = useState('menu');
    const [foundWords, setFoundWords] = useState([]);
    const [selectedCells, setSelectedCells] = useState([]); // [{r, c}, ...]
    const [score, setScore] = useState(0);

    const startGame = () => {
        setFoundWords([]);
        setSelectedCells([]);
        setScore(0);
        setGameState('playing');
    };

    const handleCellClick = (r, c) => {
        // Simple selection: Click to toggle. Logic to check if valid selection (straight line) is complex,
        // so for child MVP, we just collect clicks and check if they form a word in any order or if they matches a word.
        // Better: Click start, Click end?
        // Let's do: Click to Add to selection. If selection matches a word, clear selection and add to found.

        const cellId = `${r}-${c}`;
        const existing = selectedCells.find(cell => `${cell.r}-${cell.c}` === cellId);

        let newSelection;
        if (existing) {
            newSelection = selectedCells.filter(cell => `${cell.r}-${cell.c}` !== cellId);
        } else {
            newSelection = [...selectedCells, { r, c, val: fixedGrid[r][c] }];
        }

        setSelectedCells(newSelection);
        checkWord(newSelection);
    };

    const checkWord = (selection) => {
        // Construct word from selection (sort by r then c to handle L-R, match string)
        // This is tricky because user might click backwards.
        // Let's just join the values and check if it reverse matches too.

        if (selection.length < 3) return;

        // Try to form a word based on standard reading direction or just check if the set of letters matches?
        // No, order matters.
        // Let's sort logic:
        // Horizontal: same r, increasing c
        // Vertical: same c, increasing r
        // Diagonal: increasing r and c

        // Simplified for MVP: Just check if the accumulated string matches any word?
        // We rely on user clicking in order?
        const word = selection.map(s => s.val).join('');
        const rev = selection.map(s => s.val).reverse().join('');

        const match = wordsToFind.find(w => w === word || w === rev);

        if (match && !foundWords.includes(match)) {
            setFoundWords(prev => [...prev, match]);
            setSelectedCells([]);
            setScore(prev => prev + 10);

            if (foundWords.length + 1 === wordsToFind.length) {
                finishGame();
            }
        }
    };

    const finishGame = async () => {
        setGameState('won');
        await completeSession(score + 10, 'Normal', {
            wordsFound: foundWords.length + 1
        });
    };

    const handleExit = () => navigate(`/child-dashboard/${childId}`);

    if (gameState === 'menu') {
        return (
            <div className="min-h-screen bg-orange-50 p-4 font-comic flex flex-col items-center justify-center space-y-8 animate-fade-in">
                <button onClick={handleExit} className="absolute top-4 left-4 p-2 bg-white rounded-full shadow-sm hover:bg-slate-100">
                    <ArrowLeft className="h-6 w-6 text-slate-600" />
                </button>
                <div className="text-center">
                    <Search className="h-24 w-24 text-orange-500 mx-auto mb-4 animate-bounce" />
                    <h1 className="text-4xl font-black text-orange-500 tracking-wide drop-shadow-sm">Word Search 🔎</h1>
                    <p className="text-orange-400 font-bold text-xl mt-2">Find the hidden animals!</p>
                </div>

                <button
                    onClick={startGame}
                    className="bg-orange-500 hover:bg-orange-600 text-white p-6 rounded-[2rem] shadow-xl border-b-8 border-orange-700 hover:-translate-y-2 transition-all font-black text-2xl px-12"
                >
                    Start Searching
                </button>
            </div>
        );
    }

    if (gameState === 'won') {
        return (
            <div className="min-h-screen bg-orange-50 p-4 font-comic flex flex-col items-center justify-center space-y-8 animate-fade-in">
                <Star className="h-24 w-24 text-yellow-400 animate-spin-slow" />
                <h1 className="text-5xl font-black text-orange-500 drop-shadow-sm">Found 'Em All! 🎉</h1>

                <div className="bg-white p-8 rounded-[2rem] shadow-xl text-center space-y-4 max-w-md w-full">
                    <div className="text-3xl font-black text-slate-700">{score + 10} Points</div>
                    <div className="grid grid-cols-2 gap-2 text-left">
                        {wordsToFind.map(w => (
                            <div key={w} className="flex items-center gap-2 text-green-600 font-bold">
                                <CheckCircle className="h-4 w-4" /> {w}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex gap-4">
                    <button onClick={startGame} className="bg-orange-500 text-white px-8 py-4 rounded-2xl font-black text-xl shadow-lg hover:bg-orange-600 transition-colors">
                        Play Again
                    </button>
                    <button onClick={handleExit} className="bg-white text-slate-400 px-8 py-4 rounded-2xl font-bold text-xl hover:bg-slate-50 transition-colors">
                        Exit
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-orange-50 p-4 font-comic flex flex-col items-center pt-8">
            <div className="w-full max-w-2xl flex justify-between items-center mb-8">
                <button onClick={() => setGameState('menu')} className="p-2 bg-white rounded-full shadow-sm hover:bg-slate-100">
                    <ArrowLeft className="h-6 w-6 text-slate-600" />
                </button>
                <div className="bg-yellow-100 px-6 py-2 rounded-full border-2 border-yellow-300 flex items-center gap-2">
                    <Star className="text-yellow-500 fill-yellow-500 h-6 w-6" />
                    <span className="text-2xl font-black text-yellow-600">{score}</span>
                </div>
            </div>

            <div className="flex flex-col md:flex-row gap-8 items-start w-full max-w-4xl mx-auto">
                <div className="flex-1 bg-white rounded-[2rem] p-6 shadow-xl border-b-8 border-orange-200 w-full">
                    <div className="grid grid-cols-8 gap-2">
                        {fixedGrid.map((row, r) => (
                            row.map((letter, c) => {
                                const isSelected = selectedCells.find(cell => cell.r === r && cell.c === c);
                                return (
                                    <button
                                        key={`${r}-${c}`}
                                        onClick={() => handleCellClick(r, c)}
                                        className={`aspect-square rounded-xl font-bold text-xl flex items-center justify-center transition-all ${isSelected ? 'bg-orange-500 text-white transform scale-90' : 'bg-slate-50 text-slate-700 hover:bg-orange-100'}`}
                                    >
                                        {letter}
                                    </button>
                                );
                            })
                        ))}
                    </div>
                </div>

                <div className="bg-white rounded-[2rem] p-6 shadow-xl w-full md:w-64 border-b-8 border-slate-200">
                    <h3 className="text-xl font-black text-slate-700 mb-4 text-center">Words to Find</h3>
                    <div className="space-y-2">
                        {wordsToFind.map(word => (
                            <div
                                key={word}
                                className={`p-3 rounded-xl font-bold text-center transition-all ${foundWords.includes(word) ? 'bg-green-100 text-green-600 line-through opacity-50' : 'bg-slate-50 text-slate-600'}`}
                            >
                                {word}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <p className="mt-8 text-center text-slate-400 font-bold">Tap letters in order to find matches!</p>
        </div>
    );
};

export default WordSearch;
