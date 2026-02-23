import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Video, Mic, StopCircle, Play, Film } from 'lucide-react';
import useGameSession from '../../../hooks/useGameSession';

const clips = [
    { id: 1, title: "The Hero's Speech", desc: "You are the hero saving the city!", duration: 5 },
    { id: 2, title: "The Silly Robot", desc: "You are a robot malfunctioning!", duration: 5 },
    { id: 3, title: "The Scaredy Cat", desc: "You saw a ghost! Eek!", duration: 5 },
];

const VoiceActor = () => {
    const navigate = useNavigate();
    const { completeSession, childId } = useGameSession('Voice Actor', 'Talent');
    const [selectedClip, setSelectedClip] = useState(null);
    const [isRecording, setIsRecording] = useState(false);
    const [recordedAudio, setRecordedAudio] = useState(null);
    const mediaRecorderRef = useRef(null);
    const audioChunksRef = useRef([]);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);

            mediaRecorderRef.current.ondataavailable = (e) => audioChunksRef.current.push(e.data);
            mediaRecorderRef.current.onstop = () => {
                const blob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
                const url = URL.createObjectURL(blob);
                setRecordedAudio(url);
                audioChunksRef.current = [];
            };

            mediaRecorderRef.current.start();
            setIsRecording(true);
        } catch (err) {
            console.error("Mic error", err);
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    };

    const handleExit = async () => {
        await completeSession(100, 'Voice Actor', { clipsDubbed: 1 });
        navigate('/child-dashboard/' + (childId === 'guest' ? 'guest' : childId));
    };

    return (
        <div className="min-h-screen bg-red-500 p-6 flex flex-col font-comic text-white">
            <div className="flex justify-between items-center mb-6">
                <button onClick={handleExit} className="bg-white/20 p-3 rounded-full hover:bg-white/30"><ArrowLeft className="h-8 w-8 text-white" /></button>
                <h1 className="text-3xl font-black drop-shadow-md flex items-center gap-3">
                    <Video className="h-8 w-8" /> Voice Studio
                </h1>
                <div className="w-14" />
            </div>

            <div className="flex-1 max-w-4xl mx-auto w-full">
                {!selectedClip ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {clips.map(clip => (
                            <button
                                key={clip.id}
                                onClick={() => setSelectedClip(clip)}
                                className="bg-white text-slate-800 p-6 rounded-[2rem] shadow-xl hover:scale-105 transition-transform text-left group"
                            >
                                <div className="bg-red-100 p-4 rounded-2xl mb-4 group-hover:bg-red-500 transition-colors">
                                    <Film className="h-10 w-10 text-red-500 group-hover:text-white" />
                                </div>
                                <h3 className="text-xl font-black">{clip.title}</h3>
                                <p className="text-slate-500 text-sm mt-1">{clip.desc}</p>
                            </button>
                        ))}
                    </div>
                ) : (
                    <div className="bg-slate-900 rounded-[3rem] overflow-hidden shadow-2xl border-8 border-slate-800">
                        {/* Mock Video Area */}
                        <div className="aspect-video bg-black relative flex items-center justify-center">
                            <h2 className="text-4xl font-black text-slate-700 select-none">VIDEO PLAYBACK AREA</h2>
                            <div className="absolute top-4 left-4 bg-red-600 px-3 py-1 rounded text-xs font-bold uppercase tracking-widest">
                                REC
                            </div>
                        </div>

                        <div className="bg-slate-800 p-8 flex items-center justify-between">
                            <div>
                                <h3 className="text-2xl font-bold">{selectedClip.title}</h3>
                                <p className="text-slate-400">{selectedClip.desc}</p>
                            </div>

                            <div className="flex gap-4">
                                {!recordedAudio ? (
                                    !isRecording ? (
                                        <button
                                            onClick={startRecording}
                                            className="bg-red-500 hover:bg-red-600 text-white font-bold py-4 px-8 rounded-full shadow-lg flex items-center gap-2"
                                        >
                                            <Mic className="h-6 w-6" /> Start Dubbing
                                        </button>
                                    ) : (
                                        <button
                                            onClick={stopRecording}
                                            className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-4 px-8 rounded-full shadow-lg flex items-center gap-2 animate-pulse"
                                        >
                                            <StopCircle className="h-6 w-6" /> Stop
                                        </button>
                                    )
                                ) : (
                                    <div className="flex gap-4">
                                        <button
                                            onClick={() => new Audio(recordedAudio).play()}
                                            className="bg-green-500 hover:bg-green-600 text-white font-bold py-4 px-8 rounded-full shadow-lg flex items-center gap-2"
                                        >
                                            <Play className="h-6 w-6" /> Review
                                        </button>
                                        <button
                                            onClick={() => setRecordedAudio(null)}
                                            className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-4 px-8 rounded-full shadow-lg"
                                        >
                                            Redo
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VoiceActor;
