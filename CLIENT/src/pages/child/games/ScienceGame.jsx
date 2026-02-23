import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useGameSession from '../../../hooks/useGameSession';
import { ArrowLeft, Rocket, Leaf, Heart, Star, CheckCircle, XCircle } from 'lucide-react';

const quizzes = {
    space: {
        title: 'Space Explorer',
        icon: Rocket,
        color: 'from-indigo-400 to-violet-500',
        questions: [
            { q: 'What is the closest planet to the Sun?', options: ['Venus', 'Mars', 'Mercury', 'Earth'], a: 'Mercury' },
            { q: 'Which planet has rings?', options: ['Mars', 'Saturn', 'Jupiter', 'Venus'], a: 'Saturn' },
            { q: 'The sun is a...', options: ['Planet', 'Star', 'Moon', 'Asteroid'], a: 'Star' },
            { q: 'Who was the first person on the moon?', options: ['Buzz Lightyear', 'Neil Armstrong', 'Elon Musk', 'Yuri Gagarin'], a: 'Neil Armstrong' }
        ]
    },
    nature: {
        title: 'Nature & Animals',
        icon: Leaf,
        color: 'from-green-400 to-emerald-500',
        questions: [
            { q: 'What do pandas eat?', options: ['Meat', 'Bamboo', 'Fish', 'Pizza'], a: 'Bamboo' },
            { q: 'Which animal is the fastest land animal?', options: ['Lion', 'Cheetah', 'Horse', 'Rabbit'], a: 'Cheetah' },
            { q: 'Which bird cannot fly?', options: ['Eagle', 'Parrot', 'Penguin', 'Owl'], a: 'Penguin' },
            { q: 'Trees give us...', options: ['Oxygen', 'Gold', 'Plastic', 'Candy'], a: 'Oxygen' }
        ]
    },
    body: {
        title: 'Human Body',
        icon: Heart,
        color: 'from-red-400 to-pink-500',
        questions: [
            { q: 'Which organ pumps blood?', options: ['Brain', 'Lungs', 'Heart', 'Stomach'], a: 'Heart' },
            { q: 'How many teeth does an adult have?', options: ['20', '32', '50', '100'], a: '32' },
            { q: 'Which part of the body helps you think?', options: ['Heart', 'Brain', 'Knee', 'Elbow'], a: 'Brain' },
            { q: 'What protects your brain?', options: ['Skull', 'Ribs', 'Hair', 'Hat'], a: 'Skull' }
        ]
    }
};

const ScienceQuiz = () => {
    const navigate = useNavigate();
    const { childId } = useParams();
    const { completeSession } = useGameSession('Science Explorer');

    const [gameState, setGameState] = useState('menu');
    const [topic, setTopic] = useState(null);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [answered, setAnswered] = useState(false);
    const [feedback, setFeedback] = useState(null);

    const startQuiz = (selectedTopic) => {
        setTopic(selectedTopic);
        setScore(0);
        setCurrentQuestionIndex(0);
        setAnswered(false);
        setFeedback(null);
        setGameState('playing');
    };

    const handleAnswer = (option) => {
        if (answered) return;
        setAnswered(true);

        const currentQ = quizzes[topic].questions[currentQuestionIndex];
        const isCorrect = option === currentQ.a;

        if (isCorrect) {
            setScore(prev => prev + 10);
            setFeedback('correct');
        } else {
            setFeedback('incorrect');
        }

        setTimeout(() => {
            if (currentQuestionIndex < quizzes[topic].questions.length - 1) {
                setCurrentQuestionIndex(prev => prev + 1);
                setAnswered(false);
                setFeedback(null);
            } else {
                finishGame();
            }
        }, 1500);
    };

    const finishGame = async () => {
        setGameState('won');
        await completeSession(score, topic, {
            topic: quizzes[topic].title,
            totalQuestions: quizzes[topic].questions.length
        });
    };

    const handleExit = () => navigate(`/child-dashboard/${childId}`);

    if (gameState === 'menu') {
        return (
            <div className="min-h-screen bg-indigo-50 p-4 font-comic flex flex-col items-center justify-center space-y-8 animate-fade-in">
                <button onClick={handleExit} className="absolute top-4 left-4 p-2 bg-white rounded-full shadow-sm hover:bg-slate-100">
                    <ArrowLeft className="h-6 w-6 text-slate-600" />
                </button>
                <div className="text-center">
                    <Rocket className="h-24 w-24 text-indigo-500 mx-auto mb-4 animate-bounce" />
                    <h1 className="text-4xl font-black text-indigo-500 tracking-wide drop-shadow-sm">Science Explorer 🚀</h1>
                    <p className="text-indigo-400 font-bold text-xl mt-2">Discover the world!</p>
                </div>

                <div className="grid gap-4 w-full max-w-sm">
                    {Object.keys(quizzes).map(key => {
                        const q = quizzes[key];
                        const Icon = q.icon;
                        return (
                            <button
                                key={key}
                                onClick={() => startQuiz(key)}
                                className={`bg-gradient-to-r ${q.color} text-white p-6 rounded-[2rem] shadow-xl hover:-translate-y-2 transition-all flex items-center gap-4`}
                            >
                                <div className="bg-white/20 p-3 rounded-full">
                                    <Icon className="h-8 w-8" />
                                </div>
                                <span className="font-black text-2xl">{q.title}</span>
                            </button>
                        );
                    })}
                </div>
            </div>
        );
    }

    if (gameState === 'won') {
        return (
            <div className="min-h-screen bg-indigo-50 p-4 font-comic flex flex-col items-center justify-center space-y-8 animate-fade-in">
                <Star className="h-24 w-24 text-yellow-400 animate-spin-slow" />
                <h1 className="text-5xl font-black text-indigo-500 drop-shadow-sm">Quiz Complete!</h1>

                <div className="bg-white p-8 rounded-[2rem] shadow-xl text-center space-y-4 max-w-md w-full">
                    <div className="text-3xl font-black text-slate-700">{score} Points</div>
                    <p className="text-slate-500 font-bold">You learned about {quizzes[topic].title}!</p>
                </div>

                <div className="flex gap-4">
                    <button onClick={() => setGameState('menu')} className="bg-indigo-500 text-white px-8 py-4 rounded-2xl font-black text-xl shadow-lg hover:bg-indigo-600 transition-colors">
                        Explore More
                    </button>
                    <button onClick={handleExit} className="bg-white text-slate-400 px-8 py-4 rounded-2xl font-bold text-xl hover:bg-slate-50 transition-colors">
                        Exit
                    </button>
                </div>
            </div>
        );
    }

    const currentQ = quizzes[topic].questions[currentQuestionIndex];

    return (
        <div className="min-h-screen bg-indigo-50 p-4 font-comic flex flex-col items-center pt-8">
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
                <div className="bg-white rounded-[3rem] p-8 md:p-12 shadow-xl border-b-8 border-indigo-200 relative">
                    <div className="text-center mb-8">
                        <span className="inline-block px-4 py-1 bg-indigo-100 text-indigo-600 rounded-full text-sm font-bold mb-4">
                            Question {currentQuestionIndex + 1} of {quizzes[topic].questions.length}
                        </span>
                        <h2 className="text-3xl font-black text-slate-800 leading-tight">
                            {currentQ.q}
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        {currentQ.options.map(opt => {
                            let statusClass = 'bg-slate-50 text-slate-700 hover:bg-indigo-50 border-slate-100';
                            if (feedback) {
                                if (opt === currentQ.a) statusClass = 'bg-green-100 text-green-700 border-green-500';
                                else if (feedback === 'incorrect' && answered) statusClass = 'opacity-50';
                            }

                            return (
                                <button
                                    key={opt}
                                    onClick={() => handleAnswer(opt)}
                                    disabled={answered}
                                    className={`p-6 rounded-2xl border-4 text-xl font-bold transition-all transform ${!answered && 'hover:-translate-y-1 active:scale-95'} ${statusClass}`}
                                >
                                    <div className="flex items-center justify-between">
                                        {opt}
                                        {feedback === 'correct' && opt === currentQ.a && <CheckCircle className="h-6 w-6" />}
                                        {feedback === 'incorrect' && opt === currentQ.a && <CheckCircle className="h-6 w-6 text-green-500" />}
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

export default ScienceQuiz;
