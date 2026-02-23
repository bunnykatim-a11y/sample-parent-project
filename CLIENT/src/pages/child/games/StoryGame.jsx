import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useGameSession from '../../../hooks/useGameSession';
import { Loader2, Sparkles, BookOpen, PenTool, Save, ArrowLeft, Send } from 'lucide-react';

const StoryBuilder = () => {
    const navigate = useNavigate();
    const { childId } = useParams();
    const { completeSession } = useGameSession('Story Builder', 'Talent');

    const [topic, setTopic] = useState('');
    const [storyParts, setStoryParts] = useState([]);
    const [currentInput, setCurrentInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [gameState, setGameState] = useState('start'); // start, building, finished

    const startStory = async (e) => {
        e.preventDefault();
        setLoading(true);
        // Simulate AI starter
        setTimeout(() => {
            setStoryParts([{ type: 'ai', text: `Once upon a time, in a magical land of ${topic}, there lived a tiny dragon named Sparky.` }]);
            setGameState('building');
            setLoading(false);
        }, 1500);
    };

    const addPart = async (e) => {
        e.preventDefault();
        if (!currentInput.trim()) return;

        const newParts = [...storyParts, { type: 'user', text: currentInput }];
        setStoryParts(newParts);
        setCurrentInput('');
        setLoading(true);

        // Simulate AI continuation
        setTimeout(() => {
            const aiText = generateContinuation(topic, newParts.length);
            setStoryParts(prev => [...prev, { type: 'ai', text: aiText }]);
            setLoading(false);
        }, 1500);
    };

    const generateContinuation = (topic, length) => {
        const continuations = [
            "Suddenly, something unexpected happened!",
            "Sparky looked around and saw a mysterious glowing object.",
            "Then, a friendly wizard appeared with a wand.",
            "The sky turned purple and it started raining candy!",
            "They decided to go on an adventure together."
        ];
        return continuations[length % continuations.length];
    };

    const finishStory = async () => {
        setGameState('finished');
        await completeSession(storyParts.length * 5, 'Creative', {
            topic,
            parts: storyParts.length
        });
    };

    const handleExit = () => navigate(`/child-dashboard/${childId}`);

    if (gameState === 'start') {
        return (
            <div className="min-h-screen bg-purple-50 p-4 font-comic flex flex-col items-center justify-center space-y-8 animate-fade-in">
                <button onClick={handleExit} className="absolute top-4 left-4 p-2 bg-white rounded-full shadow-sm hover:bg-slate-100">
                    <ArrowLeft className="h-6 w-6 text-slate-600" />
                </button>
                <div className="text-center">
                    <PenTool className="h-24 w-24 text-purple-500 mx-auto mb-4 animate-bounce" />
                    <h1 className="text-4xl font-black text-purple-500 tracking-wide drop-shadow-sm">Story Builder ✍️</h1>
                    <p className="text-purple-400 font-bold text-xl mt-2">Write a magical story together!</p>
                </div>

                <form onSubmit={startStory} className="w-full max-w-md space-y-4">
                    <input
                        type="text"
                        className="w-full p-6 rounded-[2rem] border-4 border-purple-200 text-2xl font-bold text-center focus:border-purple-500 outline-none placeholder-purple-200 text-purple-700"
                        placeholder="I want a story about..."
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        required
                    />
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-purple-500 hover:bg-purple-600 text-white p-6 rounded-[2rem] shadow-xl border-b-8 border-purple-700 hover:-translate-y-2 transition-all font-black text-2xl"
                    >
                        {loading ? <Loader2 className="animate-spin h-8 w-8 mx-auto" /> : 'Start Writing!'}
                    </button>
                </form>
            </div>
        );
    }

    if (gameState === 'finished') {
        return (
            <div className="min-h-screen bg-purple-50 p-4 font-comic flex flex-col items-center justify-center space-y-8 animate-fade-in">
                <BookOpen className="h-24 w-24 text-purple-500 animate-pulse" />
                <h1 className="text-4xl font-black text-purple-500 tracking-wide">The End!</h1>

                <div className="bg-white p-8 rounded-[2rem] shadow-xl max-w-2xl w-full max-h-[60vh] overflow-y-auto border-4 border-purple-100">
                    <h2 className="text-3xl font-black text-slate-700 mb-6 text-center underline decoration-purple-300">The Adventure of {topic}</h2>
                    {storyParts.map((part, i) => (
                        <p key={i} className={`mb-4 text-xl font-medium leading-relaxed ${part.type === 'ai' ? 'text-slate-600' : 'text-purple-600 font-bold'}`}>
                            {part.text}
                        </p>
                    ))}
                </div>

                <div className="flex gap-4">
                    <button onClick={() => { setGameState('start'); setStoryParts([]); setTopic(''); }} className="bg-purple-500 text-white px-8 py-4 rounded-2xl font-black text-xl shadow-lg hover:bg-purple-600 transition-colors">
                        Write Another
                    </button>
                    <button onClick={handleExit} className="bg-white text-slate-400 px-8 py-4 rounded-2xl font-bold text-xl hover:bg-slate-50 transition-colors">
                        Exit
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-purple-50 p-4 font-comic flex flex-col items-center pt-8">
            <div className="w-full max-w-3xl flex justify-between items-center mb-8">
                <button onClick={() => setGameState('start')} className="p-2 bg-white rounded-full shadow-sm hover:bg-slate-100">
                    <ArrowLeft className="h-6 w-6 text-slate-600" />
                </button>
                <div className="bg-white px-6 py-2 rounded-full shadow-sm border-2 border-purple-100 font-bold text-slate-600">
                    Topic: {topic}
                </div>
                <button onClick={finishStory} className="p-2 bg-green-100 text-green-600 rounded-full hover:bg-green-200 transition-colors" title="Finish Story">
                    <Save className="h-6 w-6" />
                </button>
            </div>

            <div className="w-full max-w-3xl flex-1 flex flex-col gap-4">
                <div className="flex-1 bg-white rounded-[2.5rem] p-8 shadow-xl border-b-8 border-purple-200 overflow-y-auto max-h-[50vh] scroll-smooth space-y-4">
                    {storyParts.map((part, i) => (
                        <div key={i} className={`p-4 rounded-2xl ${part.type === 'ai' ? 'bg-slate-50 text-slate-700' : 'bg-purple-50 text-purple-700 border-2 border-purple-100 ml-auto max-w-[80%]'}`}>
                            {part.type === 'ai' && <Sparkles className="h-4 w-4 text-purple-400 mb-1" />}
                            <p className="text-lg font-medium">{part.text}</p>
                        </div>
                    ))}
                    {loading && (
                        <div className="flex items-center gap-2 text-purple-400 animate-pulse">
                            <Sparkles className="h-4 w-4" /> Writing...
                        </div>
                    )}
                </div>

                <form onSubmit={addPart} className="relative">
                    <input
                        type="text"
                        className="w-full p-6 pr-20 rounded-[2rem] border-4 border-purple-200 text-xl font-bold focus:border-purple-500 outline-none shadow-lg placeholder-purple-200 text-slate-700"
                        placeholder="What happens next?"
                        value={currentInput}
                        onChange={(e) => setCurrentInput(e.target.value)}
                        autoFocus
                    />
                    <button
                        type="submit"
                        disabled={!currentInput.trim() || loading}
                        className="absolute right-3 top-3 bottom-3 bg-purple-500 text-white p-3 rounded-full hover:bg-purple-600 transition-colors disabled:opacity-50"
                    >
                        <Send className="h-6 w-6" />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default StoryBuilder;
