
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Loader2, Sparkles, BookOpen, Volume2, CloudRain } from 'lucide-react';

const StoryTime = () => {
    const navigate = useNavigate();
    const [topic, setTopic] = useState('');
    const [story, setStory] = useState(null);
    const [loading, setLoading] = useState(false);
    const [speaking, setSpeaking] = useState(false);

    const generateStory = async (e) => {
        e.preventDefault();
        const childId = localStorage.getItem('activeChildId');
        if (!topic || !childId) return;

        setLoading(true);
        try {
            const { data } = await api.post('/ai/story', { childId, topic }); // Needs backend support
            setStory(data);
            // Log activity
            await api.post('/analytics/log', {
                childId,
                type: 'story',
                title: `Story about ${topic}`,
                duration: 60, // approximate reading time or actual
                score: 5 // completion points
            });
        } catch (err) {
            console.error(err);
            alert("The computer is thinking too hard! Try another topic.");
        } finally {
            setLoading(false);
        }
    };

    const speak = () => {
        if (!story) return;
        if (speaking) {
            window.speechSynthesis.cancel();
            setSpeaking(false);
            return;
        }

        const utterance = new SpeechSynthesisUtterance(`${story.title}. ${story.content}`);
        utterance.rate = 0.9;
        utterance.pitch = 1.1; // Slightly higher pitch for "friendly" voice
        utterance.onend = () => setSpeaking(false);
        window.speechSynthesis.speak(utterance);
        setSpeaking(true);
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
            <div className="text-center">
                <h1 className="text-4xl font-black text-purple-600 mb-2 drop-shadow-sm tracking-wide">Story Magic</h1>
                <p className="text-xl text-purple-400 font-bold">What adventure shall we go on today?</p>
            </div>

            {!story ? (
                <div className="bg-white rounded-[3rem] p-10 shadow-xl border-b-8 border-purple-200 text-center relative overflow-hidden">
                    <div className="absolute top-[-20%] left-[-10%] w-64 h-64 bg-purple-50 rounded-full blur-3xl opacity-50"></div>
                    <div className="relative z-10">
                        <div className="h-32 w-32 bg-purple-100 rounded-full mx-auto mb-8 flex items-center justify-center animate-float">
                            <Sparkles className="h-16 w-16 text-purple-500" />
                        </div>
                        <form onSubmit={generateStory} className="space-y-8 max-w-lg mx-auto">
                            <div>
                                <label className="block text-2xl font-black text-slate-700 mb-4">I want a story about...</label>
                                <input
                                    type="text"
                                    className="w-full text-center text-2xl p-6 rounded-3xl border-4 border-purple-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-100 outline-none transition-all placeholder-purple-200 text-purple-700 font-bold"
                                    placeholder="e.g. A flying dinosaur..."
                                    value={topic}
                                    onChange={(e) => setTopic(e.target.value)}
                                    required
                                    autoFocus
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-purple-500 hover:bg-purple-600 text-white text-2xl font-black py-5 px-12 rounded-full shadow-lg shadow-purple-500/30 transform active:scale-95 transition-all disabled:opacity-70 disabled:cursor-wait"
                            >
                                {loading ? (
                                    <span className="flex items-center justify-center">
                                        <Loader2 className="animate-spin mr-3 h-8 w-8" /> Writing Magic...
                                    </span>
                                ) : 'Create My Story! ✨'}
                            </button>
                        </form>
                    </div>
                </div>
            ) : (
                <div className="bg-white rounded-[3rem] p-10 md:p-14 shadow-2xl border-b-8 border-yellow-200 relative animate-in zoom-in-95 duration-500">
                    <button
                        onClick={speak}
                        className={`absolute top-6 right-6 md:top-10 md:right-10 p-4 rounded-full shadow-md transition-all flex items-center gap-2 font-bold ${speaking ? 'bg-red-500 text-white hover:bg-red-600' : 'bg-yellow-400 text-white hover:bg-yellow-500'
                            }`}
                        title="Read Aloud"
                    >
                        {speaking ? <Volume2 className="h-6 w-6 animate-pulse" /> : <Volume2 className="h-6 w-6" />}
                        <span className="hidden md:inline">{speaking ? 'Stop' : 'Read to Me'}</span>
                    </button>

                    <h2 className="text-4xl md:text-5xl font-black text-purple-800 mb-8 text-center font-heading leading-tight">{story.title}</h2>

                    <div className="prose prose-xl max-w-none text-slate-700 leading-loose font-comic bg-amber-50/50 p-6 rounded-3xl border-2 border-amber-100">
                        {story.content.split('\n').map((para, i) => <p key={i} className="mb-6 first-letter:text-5xl first-letter:font-black first-letter:text-purple-500">{para}</p>)}
                    </div>

                    <div className="mt-12 flex justify-center">
                        <button onClick={() => { setStory(null); setTopic(''); setSpeaking(false); window.speechSynthesis.cancel(); }} className="bg-green-500 hover:bg-green-600 text-white text-xl font-black py-4 px-10 rounded-full shadow-lg shadow-green-500/30 hover:-translate-y-1 transition-all">
                            Write Another One! 🔄
                        </button>
                    </div>
                </div>
            )}

            <div className="text-center pt-8">
                <button onClick={() => navigate('/child-dashboard')} className="text-slate-400 hover:text-slate-600 font-bold text-lg underline hover:no-underline transition-all">
                    Leave Library
                </button>
            </div>
        </div>
    );
};

export default StoryTime;
