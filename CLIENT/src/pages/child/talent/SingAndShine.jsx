import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Mic, StopCircle, Play, Music, Star } from 'lucide-react';
import useGameSession from '../../../hooks/useGameSession';

const songs = [
    { title: "Twinkle Twinkle Little Star", lyrics: ["Twinkle, twinkle, little star,", "How I wonder what you are!", "Up above the world so high,", "Like a diamond in the sky."] },
    { title: "Happy Birthday", lyrics: ["Happy Birthday to you,", "Happy Birthday to you,", "Happy Birthday dear friend,", "Happy Birthday to you!"] },
    { title: "Row Row Row Your Boat", lyrics: ["Row, row, row your boat,", "Gently down the stream.", "Merrily, merrily, merrily, merrily,", "Life is but a dream."] }
];

const SingAndShine = () => {
    const navigate = useNavigate();
    const { completeSession, childId } = useGameSession('sing-and-shine', 'Talent');
    const [selectedSong, setSelectedSong] = useState(null);
    const [isRecording, setIsRecording] = useState(false);
    const [audioUrl, setAudioUrl] = useState(null);
    const mediaRecorderRef = useRef(null);
    const audioChunksRef = useRef([]);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);

            mediaRecorderRef.current.ondataavailable = (event) => {
                audioChunksRef.current.push(event.data);
            };

            mediaRecorderRef.current.onstop = () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
                const url = URL.createObjectURL(audioBlob);
                setAudioUrl(url);
                audioChunksRef.current = [];
            };

            mediaRecorderRef.current.start();
            setIsRecording(true);
        } catch (err) {
            console.error("Error accessing microphone:", err);
            alert("We need microphone access to hear you sing!");
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            // Stop all tracks to release mic
            mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
        }
    };

    const handleExit = async () => {
        await completeSession(100, 'Pop Star', { song: selectedSong?.title });
        navigate('/child-dashboard/' + (childId === 'guest' ? 'guest' : childId));
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-pink-400 to-rose-500 p-6 flex flex-col font-comic">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <button
                    onClick={handleExit}
                    className="bg-white p-3 rounded-full hover:scale-110 transition-transform shadow-lg"
                >
                    <ArrowLeft className="h-8 w-8 text-pink-600" />
                </button>
                <div className="bg-white/20 backdrop-blur px-6 py-2 rounded-2xl border-2 border-white/40">
                    <h1 className="text-3xl font-black text-white drop-shadow-md flex items-center gap-3">
                        <Mic className="h-8 w-8 text-pink-200" /> Sing & Shine
                    </h1>
                </div>
                <div className="w-14" />
            </div>

            <div className="flex-1 max-w-4xl mx-auto w-full flex flex-col items-center">
                {!selectedSong ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                        {songs.map(song => (
                            <button
                                key={song.title}
                                onClick={() => setSelectedSong(song)}
                                className="bg-white p-8 rounded-[2.5rem] shadow-xl hover:scale-105 transition-transform flex flex-col items-center gap-4 group"
                            >
                                <div className="bg-pink-100 p-6 rounded-full group-hover:bg-pink-500 transition-colors">
                                    <Music className="h-12 w-12 text-pink-500 group-hover:text-white" />
                                </div>
                                <h3 className="text-2xl font-black text-slate-800 text-center">{song.title}</h3>
                            </button>
                        ))}
                    </div>
                ) : (
                    <div className="bg-white rounded-[3rem] p-10 shadow-2xl w-full text-center relative overflow-hidden">
                        <h2 className="text-3xl font-black text-pink-600 mb-8">{selectedSong.title}</h2>

                        <div className="space-y-4 mb-10 min-h-[200px] flex flex-col justify-center">
                            {selectedSong.lyrics.map((line, i) => (
                                <p key={i} className="text-2xl md:text-3xl font-bold text-slate-700 animate-fade-in" style={{ animationDelay: `${i * 1}s` }}>
                                    {line}
                                </p>
                            ))}
                        </div>

                        <div className="flex justify-center gap-6">
                            {!isRecording && !audioUrl && (
                                <button
                                    onClick={startRecording}
                                    className="bg-red-500 hover:bg-red-600 text-white font-black text-2xl py-4 px-10 rounded-full shadow-lg flex items-center gap-3 animate-pulse"
                                >
                                    <Mic className="h-8 w-8" /> RECORD
                                </button>
                            )}

                            {isRecording && (
                                <button
                                    onClick={stopRecording}
                                    className="bg-slate-800 hover:bg-slate-900 text-white font-black text-2xl py-4 px-10 rounded-full shadow-lg flex items-center gap-3"
                                >
                                    <StopCircle className="h-8 w-8" /> STOP
                                </button>
                            )}

                            {audioUrl && (
                                <div className="flex gap-4">
                                    <button
                                        onClick={() => { const a = new Audio(audioUrl); a.play(); }}
                                        className="bg-green-500 hover:bg-green-600 text-white font-black text-xl py-4 px-8 rounded-full shadow-lg flex items-center gap-2"
                                    >
                                        <Play className="h-6 w-6" /> REPLAY ME!
                                    </button>
                                    <button
                                        onClick={() => { setAudioUrl(null); setSelectedSong(null); }}
                                        className="bg-blue-500 hover:bg-blue-600 text-white font-black text-xl py-4 px-8 rounded-full shadow-lg flex items-center gap-2"
                                    >
                                        <Star className="h-6 w-6" /> NEW SONG
                                    </button>
                                </div>
                            )}
                        </div>

                        {isRecording && (
                            <div className="absolute bottom-0 left-0 w-full h-2 bg-pink-200 overflow-hidden">
                                <div className="h-full bg-pink-600 w-1/2 animate-shimmer" />
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SingAndShine;
