import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useGameSession from '../../../hooks/useGameSession';
import { ArrowLeft, BookOpen, Star, Sparkles, Check, X } from 'lucide-react';

const wordBank = [
    // Age 5-6
    { word: 'Happy', type: 'synonym', question: 'Which word means the same as Happy?', options: ['Sad', 'Joyful', 'Angry', 'Tired'], answer: 'Joyful', level: 'Age 5-6' },
    { word: 'Big', type: 'synonym', question: 'Which word means the same as Big?', options: ['Small', 'Tiny', 'Huge', 'Soft'], answer: 'Huge', level: 'Age 5-6' },
    { word: 'Run', type: 'def', question: 'What does Run mean?', options: ['To sleep', 'To move fast', 'To eat', 'To sit'], answer: 'To move fast', level: 'Age 5-6' },

    // Age 7-8
    { word: 'Brave', type: 'synonym', question: 'Which word is like Brave?', options: ['Scared', 'Courageous', 'Weak', 'Shy'], answer: 'Courageous', level: 'Age 7-8' },
    { word: 'Ancient', type: 'def', question: 'What does Ancient mean?', options: ['Very new', 'Very old', 'Shiny', 'Broken'], answer: 'Very old', level: 'Age 7-8' },
    { word: 'Discover', type: 'def', question: 'What do you do when you Discover something?', options: ['Hide it', 'Find it', 'Break it', 'Eat it'], answer: 'Find it', level: 'Age 7-8' },

    // Age 9-10
    { word: 'Exhausted', type: 'synonym', question: 'Result of running a marathon?', options: ['Energetic', 'Tired', 'Hungry', 'Bored'], answer: 'Tired', level: 'Age 9-10' }, // Simplified
    { word: 'Habitat', type: 'def', question: 'What is a Habitat?', options: ['A bad habit', 'A kind of hat', 'A natural home', 'A space rocket'], answer: 'A natural home', level: 'Age 9-10' },
    { word: 'Collaborate', type: 'def', question: 'To Collaborate means to...', options: ['Work together', 'Work alone', 'Fight', 'Sleep'], answer: 'Work together', level: 'Age 9-10' }
];

const VocabularyBuilder = () => {
    const navigate = useNavigate();
    const { childId } = useParams();
    const { completeSession } = useGameSession('Vocabulary Builder');

    const [gameState, setGameState] = useState('menu'); // menu, playing, won
    const [level, setLevel] = useState('Age 5-6');
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [questions, setQuestions] = useState([]);
    const [score, setScore] = useState(0);
    const [wordsLearned, setWordsLearned] = useState([]);
    const [selectedOption, setSelectedOption] = useState(null);
    const [feedback, setFeedback] = useState(null); // 'correct', 'incorrect'

    const levels = ['Age 5-6', 'Age 7-8', 'Age 9-10'];

    const startGame = (selectedLevel) => {
        setLevel(selectedLevel);
        const filtered = wordBank.filter(w => w.level === selectedLevel).sort(() => Math.random() - 0.5);
        setQuestions(filtered);
        setCurrentQuestionIndex(0);
        setScore(0);
        setWordsLearned([]);
        setGameState('playing');
    };

    const handleOptionClick = (option) => {
        if (selectedOption) return; // Prevent double click
        setSelectedOption(option);

        const currentQ = questions[currentQuestionIndex];
        const isCorrect = option === currentQ.answer;

        if (isCorrect) {
            setFeedback('correct');
            setScore(prev => prev + 10);
            setWordsLearned(prev => [...prev, currentQ.word]);
        } else {
            setFeedback('incorrect');
        }

        setTimeout(() => {
            if (currentQuestionIndex < questions.length - 1) {
                setCurrentQuestionIndex(prev => prev + 1);
                setSelectedOption(null);
                setFeedback(null);
            } else {
                finishGame();
            }
        }, 1500);
    };

    const finishGame = async () => {
        setGameState('won');
        await completeSession(score, level, {
            wordsLearned: wordsLearned,
            totalQuestions: questions.length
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
                    <BookOpen className="h-20 w-20 text-orange-500 mx-auto mb-4 animate-bounce" />
                    <h1 className="text-4xl font-black text-orange-500 tracking-wide drop-shadow-sm">Word Wizard 🧙‍♂️</h1>
                    <p className="text-orange-400 font-bold text-xl mt-2">Become a master of words!</p>
                </div>

                <div className="grid gap-4 w-full max-w-sm">
                    {levels.map(l => (
                        <button
                            key={l}
                            onClick={() => startGame(l)}
                            className="bg-white p-6 rounded-[2rem] shadow-xl border-b-8 border-orange-200 hover:-translate-y-2 hover:border-orange-400 transition-all font-black text-2xl text-slate-700"
                        >
                            {l}
                        </button>
                    ))}
                </div>
            </div>
        );
    }

    if (gameState === 'won') {
        return (
            <div className="min-h-screen bg-orange-50 p-4 font-comic flex flex-col items-center justify-center space-y-8 animate-fade-in">
                <Sparkles className="h-24 w-24 text-yellow-400 animate-spin-slow" />
                <h1 className="text-5xl font-black text-orange-500 drop-shadow-sm">Quest Complete!</h1>

                <div className="bg-white p-8 rounded-[2rem] shadow-xl text-center space-y-4 max-w-md w-full">
                    <div className="text-3xl font-black text-slate-700">{score} Points</div>
                    <div className="text-slate-500 font-bold">You learned {wordsLearned.length} new words!</div>
                    <div className="flex flex-wrap gap-2 justify-center mt-4">
                        {wordsLearned.map(w => (
                            <span key={w} className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-bold">
                                {w}
                            </span>
                        ))}
                    </div>
                </div>

                <div className="flex gap-4">
                    <button onClick={() => setGameState('menu')} className="bg-orange-500 text-white px-8 py-4 rounded-2xl font-black text-xl shadow-lg hover:bg-orange-600 transition-colors">
                        Play Again
                    </button>
                    <button onClick={handleExit} className="bg-white text-slate-400 px-8 py-4 rounded-2xl font-bold text-xl hover:bg-slate-50 transition-colors">
                        Exit
                    </button>
                </div>
            </div>
        );
    }

    const currentQ = questions[currentQuestionIndex];

    return (
        <div className="min-h-screen bg-orange-50 p-4 font-comic flex flex-col items-center pt-8">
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
                <div className="bg-white rounded-[3rem] p-8 md:p-12 shadow-xl border-b-8 border-orange-200 relative">
                    <div className="text-center mb-8">
                        <span className="inline-block px-4 py-1 bg-orange-100 text-orange-600 rounded-full text-sm font-bold mb-4">
                            Question {currentQuestionIndex + 1} of {questions.length}
                        </span>
                        <h2 className="text-3xl font-black text-slate-800 leading-tight">
                            {currentQ.question}
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {currentQ.options.map(opt => {
                            let statusClass = 'border-slate-100 bg-slate-50 text-slate-600 hover:border-orange-300 hover:bg-orange-50';
                            if (selectedOption === opt) {
                                if (opt === currentQ.answer) statusClass = 'border-green-500 bg-green-100 text-green-700';
                                else statusClass = 'border-red-500 bg-red-100 text-red-700';
                            } else if (selectedOption && opt === currentQ.answer) {
                                statusClass = 'border-green-500 bg-green-100 text-green-700'; // Show correct answer
                            }

                            return (
                                <button
                                    key={opt}
                                    onClick={() => handleOptionClick(opt)}
                                    disabled={!!selectedOption}
                                    className={`p-6 rounded-2xl border-4 text-xl font-bold transition-all transform ${!selectedOption && 'hover:-translate-y-1 active:scale-95'} ${statusClass}`}
                                >
                                    <div className="flex items-center justify-between">
                                        {opt}
                                        {selectedOption === opt && opt === currentQ.answer && <Check className="h-6 w-6" />}
                                        {selectedOption === opt && opt !== currentQ.answer && <X className="h-6 w-6" />}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VocabularyBuilder;
