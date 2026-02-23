import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, Mic, StopCircle, Play, Sparkles } from 'lucide-react';
import useGameSession from '../../../hooks/useGameSession';

const prompts = [
    "Once upon a time, a magical dinosaur found a...",
    "Deep in the ocean, a tiny fish discovered a...",
    "The astronaut landed on the moon and saw...",
    "In the enchanted forest, the trees began to..."
];

const StoryAdventure = () => {
    const navigate = useNavigate();
    const { completeSession, childId } = useGameSession('Story Adventure', 'Talent');
    const [currentPrompt, setCurrentPrompt] = useState(prompts[0]);
    const [isRecording, setIsRecording] = useState(false);
    const [storyParts, setStoryParts] = useState([]); // Array of audio blobs
    const mediaRecorderRef = useRef(null);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            const chunks = [];

            mediaRecorderRef.current.ondataavailable = (event) => chunks.push(event.data);
            mediaRecorderRef.current.onstop = () => {
                const blob = new Blob(chunks, { type: 'audio/wav' });
                const url = URL.createObjectURL(blob);
                setStoryParts(prev => [...prev, { url, id: Date.now() }]);
            };

            mediaRecorderRef.current.start();
            setIsRecording(true);
        } catch (err) {
            console.error("Error accessing mic:", err);
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
        }
    };

    const playFullStory = async () => {
        // Sequentially play all audio parts
        for (const part of storyParts) {
            const audio = new Audio(part.url);
            await new Promise(resolve => {
                audio.onended = resolve;
                audio.play();
            });
        }
    };

    const handleExit = async () => {
        await completeSession(100, 'Storyteller', { parts: storyParts.length });
        navigate('/child-dashboard/' + (childId === 'guest' ? 'guest' : childId));
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-500 to-purple-600 p-6 flex flex-col font-comic text-white">
            <div className="flex justify-between items-center mb-8">
                <button onClick={handleExit} className="bg-white/20 p-3 rounded-full hover:bg-white/30"><ArrowLeft className="h-8 w-8 text-white" /></button>
                <h1 className="text-3xl font-black drop-shadow-md flex items-center gap-3">
                    <BookOpen className="h-8 w-8 text-yellow-300" /> Story Adventure
                </h1>
                <div className="w-14" />
            </div>

            <div className="flex-1 max-w-3xl mx-auto w-full flex flex-col gap-6">
                {/* Prompt Card */}
                <div className="bg-white/10 backdrop-blur-md rounded-[2rem] p-8 border border-white/20">
                    <h2 className="text-slate-300 text-lg font-bold uppercase tracking-widest mb-2">Current Chapter</h2>
                    <p className="text-3xl md:text-4xl font-black leading-tight">"{currentPrompt}"</p>
                    <button
                        onClick={() => setCurrentPrompt(prompts[Math.floor(Math.random() * prompts.length)])}
                        className="mt-4 text-yellow-300 hover:text-yellow-200 font-bold flex items-center gap-2"
                    >
                        <Sparkles className="h-4 w-4" /> New Prompt
                    </button>
                </div>

                {/* Recording Controls */}
                <div className="flex justify-center gap-6 py-8">
                    {!isRecording ? (
                        <button
                            onClick={startRecording}
                            className="bg-red-500 hover:bg-red-600 text-white font-black text-2xl py-6 px-12 rounded-full shadow-xl hover:scale-105 transition-transform flex items-center gap-4 border-4 border-red-400"
                        >
                            <Mic className="h-8 w-8" /> ADD TO STORY
                        </button>
                    ) : (
                        <button
                            onClick={stopRecording}
                            className="bg-slate-800 hover:bg-slate-900 text-white font-black text-2xl py-6 px-12 rounded-full shadow-xl hover:scale-105 transition-transform flex items-center gap-4 animate-pulse"
                        >
                            <StopCircle className="h-8 w-8" /> FINISH PART
                        </button>
                    )}
                </div>

                {/* Story Timeline */}
                <div className="bg-white rounded-[2rem] p-8 text-slate-800 flex-1">
                    <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                        <Play className="h-5 w-5 text-indigo-500" /> Your Story So Far
                    </h3>

                    <div className="space-y-3">
                        {storyParts.length === 0 ? (
                            <p className="text-slate-400 italic">No story parts recorded yet. Start talking!</p>
                        ) : (
                            storyParts.map((part, i) => (
                                <div key={part.id} className="bg-indigo-50 p-4 rounded-xl flex items-center justify-between">
                                    <span className="font-bold text-indigo-900">Chapter {i + 1}</span>
                                    <button
                                        onClick={() => new Audio(part.url).play()}
                                        className="bg-indigo-200 p-2 rounded-full hover:bg-indigo-300 text-indigo-700"
                                    >
                                        <Play className="h-4 w-4" />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>

                    {storyParts.length > 0 && (
                        <button
                            onClick={playFullStory}
                            className="w-full mt-6 bg-green-500 hover:bg-green-600 text-white font-bold py-4 rounded-xl shadow-lg flex items-center justify-center gap-2"
                        >
                            <Sparkles className="h-5 w-5" /> PLAY FULL STORY
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StoryAdventure;
