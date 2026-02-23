import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Headphones, Play, Square, Save, RotateCcw, AlertCircle } from 'lucide-react';
import useGameSession from '../../../hooks/useGameSession';

const sounds = [
    { id: 'kick', label: 'Kick', color: 'bg-red-500', freq: 150, type: 'square' },
    { id: 'snare', label: 'Snare', color: 'bg-yellow-500', freq: 400, type: 'triangle' },
    { id: 'hihat', label: 'Hi-Hat', color: 'bg-blue-500', freq: 800, type: 'sawtooth' },
    { id: 'clap', label: 'Clap', color: 'bg-purple-500', freq: 600, type: 'square' },
    { id: 'tom1', label: 'Tom 1', color: 'bg-green-500', freq: 300, type: 'sine' },
    { id: 'tom2', label: 'Tom 2', color: 'bg-emerald-500', freq: 200, type: 'sine' },
    { id: 'bell', label: 'Bell', color: 'bg-pink-500', freq: 1200, type: 'sine' },
    { id: 'zap', label: 'Zap', color: 'bg-orange-500', freq: 100, type: 'sawtooth', slide: true },
];

const BeatMaker = () => {
    const navigate = useNavigate();
    const { completeSession, childId } = useGameSession('Beat Maker', 'Talent');
    const [activePad, setActivePad] = useState(null);
    const [isRecording, setIsRecording] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [recordedBeats, setRecordedBeats] = useState([]);
    const [audioError, setAudioError] = useState(false);

    const audioContext = useRef(null);
    const recordingStartTime = useRef(0);
    const playbackTimeouts = useRef([]);

    // Initialize Audio Context on demand to prevent browser warnings
    const initAudio = () => {
        if (!audioContext.current) {
            try {
                audioContext.current = new (window.AudioContext || window.webkitAudioContext)();
            } catch (e) {
                console.error("Web Audio API not supported", e);
                setAudioError(true);
            }
        }

        // Resume if suspended (browser security policy)
        if (audioContext.current && audioContext.current.state === 'suspended') {
            audioContext.current.resume();
        }
    };

    useEffect(() => {
        return () => {
            if (audioContext.current && audioContext.current.state !== 'closed') {
                audioContext.current.close().catch(console.error);
            }
            stopPlayback(); // Cleanup any ongoing timeouts
        };
    }, []);

    const playSound = useCallback((sound, isPlayback = false) => {
        initAudio(); // Ensure context is ready and resumed
        if (!audioContext.current || audioError) return;

        setActivePad(sound.id);
        setTimeout(() => setActivePad(null), 150);

        // Record the beat if we are actively recording
        if (isRecording && !isPlayback) {
            const timeOffset = Date.now() - recordingStartTime.current;
            setRecordedBeats(prev => [...prev, { sound, time: timeOffset }]);
        }

        const ctx = audioContext.current;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = sound.type;
        osc.frequency.setValueAtTime(sound.freq, ctx.currentTime);

        if (sound.slide) {
            osc.frequency.exponentialRampToValueAtTime(10, ctx.currentTime + 0.3);
        }

        // Slightly nicer synthesized drum envelope
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.8, ctx.currentTime + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.2);
    }, [isRecording, audioError]);

    const toggleRecording = () => {
        if (isRecording) {
            setIsRecording(false);
        } else {
            // Stop current playback before recording
            stopPlayback();
            setIsRecording(true);
            setRecordedBeats([]); // Clear previous recording
            recordingStartTime.current = Date.now();
        }
    };

    const stopPlayback = () => {
        setIsPlaying(false);
        setIsRecording(false);
        playbackTimeouts.current.forEach(clearTimeout);
        playbackTimeouts.current = [];
    };

    const playLoop = () => {
        if (recordedBeats.length === 0 || isPlaying) return;

        stopPlayback(); // Ensure clean state
        setIsPlaying(true);
        setIsRecording(false);

        // Find the duration of the loop (last beat time + buffer)
        const loopDuration = recordedBeats.length > 0
            ? Math.max(2000, recordedBeats[recordedBeats.length - 1].time + 500)
            : 2000;

        const scheduleBeats = () => {
            if (!isPlaying) return; // double check

            recordedBeats.forEach(beat => {
                const timeoutId = setTimeout(() => {
                    playSound(beat.sound, true);
                }, beat.time);
                playbackTimeouts.current.push(timeoutId);
            });

            // Schedule the next loop
            const loopTimeout = setTimeout(() => {
                playbackTimeouts.current = []; // Clear old timeouts
                if (isPlaying) {
                    scheduleBeats();
                }
            }, loopDuration);
            playbackTimeouts.current.push(loopTimeout);
        };

        scheduleBeats();
    };


    const handleExit = async () => {
        stopPlayback();
        await completeSession(recordedBeats.length > 0 ? 50 : 10, 'DJ Master', {
            beatsCreated: recordedBeats.length > 0 ? 1 : 0
        });
        navigate('/child-dashboard/' + (childId === 'guest' ? 'guest' : childId));
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-800 to-slate-900 p-6 flex flex-col font-comic text-white">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <button
                    onClick={handleExit}
                    className="bg-white/10 p-3 rounded-full hover:bg-white/20 transition-colors"
                >
                    <ArrowLeft className="h-8 w-8 text-white" />
                </button>
                <h1 className="text-3xl font-black drop-shadow-md flex items-center gap-3">
                    <Headphones className="h-8 w-8 text-lime-400" /> Beat Maker
                </h1>
                <div className="w-14" />
            </div>

            {/* Pads */}
            <div className="flex-1 flex flex-col items-center justify-center max-w-4xl mx-auto w-full">
                <div className="bg-slate-800 p-8 rounded-[3rem] shadow-2xl border-b-8 border-slate-950 w-full mb-8">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                        {sounds.map(sound => (
                            <button
                                key={sound.id}
                                onMouseDown={() => playSound(sound)}
                                className={`aspect-square rounded-3xl ${sound.color} shadow-lg flex flex-col items-center justify-center transition-all duration-75
                                    ${activePad === sound.id ? 'scale-95 brightness-125 translate-y-2 shadow-none' : 'hover:brightness-110 hover:-translate-y-1 border-b-8 border-black/20'}
                                `}
                            >
                                <span className="font-black text-xl md:text-2xl drop-shadow-md uppercase tracking-wider">{sound.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {audioError && (
                    <div className="bg-red-500/20 text-red-300 p-4 rounded-xl flex items-center gap-3 mb-6 w-full max-w-2xl mx-auto border border-red-500/30">
                        <AlertCircle className="h-6 w-6 shrink-0" />
                        <p className="font-bold">Audio system Error! Depending on your browser, sounds might not play.</p>
                    </div>
                )}

                {/* Controls */}
                <div className="flex flex-wrap justify-center gap-4">
                    <button
                        onClick={toggleRecording}
                        className={`${isRecording ? 'bg-red-500 border-red-700 animate-pulse' : 'bg-rose-500 border-rose-700 hover:bg-rose-400'} text-white font-bold py-4 px-6 md:px-8 rounded-2xl shadow-lg border-b-4  active:border-b-0 active:translate-y-1 transition-all flex items-center gap-2`}
                    >
                        <div className={`h-4 w-4 rounded-full ${isRecording ? 'bg-white' : 'bg-red-200'} shrink-0`} />
                        {isRecording ? 'Recording...' : 'Record Loop'}
                    </button>

                    <button
                        onClick={playLoop}
                        disabled={recordedBeats.length === 0 || isPlaying}
                        className={`${recordedBeats.length === 0 ? 'bg-slate-700 text-slate-500 border-slate-800' : 'bg-lime-500 text-slate-900 border-lime-700 hover:bg-lime-400'} font-bold py-4 px-6 md:px-8 rounded-2xl shadow-lg border-b-4 active:border-b-0 active:translate-y-1 transition-all flex items-center gap-2`}
                    >
                        <Play className="h-6 w-6" /> Play Loop ({recordedBeats.length})
                    </button>

                    <button
                        onClick={stopPlayback}
                        disabled={!isPlaying && !isRecording}
                        className={`${!isPlaying && !isRecording ? 'bg-slate-700 text-slate-500 border-slate-800' : 'bg-orange-500 text-white border-orange-700 hover:bg-orange-400'} font-bold py-4 px-6 md:px-8 rounded-2xl shadow-lg border-b-4 active:border-b-0 active:translate-y-1 transition-all flex items-center gap-2`}
                    >
                        <Square className="h-6 w-6" /> Stop
                    </button>

                    <button
                        onClick={() => { stopPlayback(); setRecordedBeats([]); }}
                        disabled={recordedBeats.length === 0}
                        className={`${recordedBeats.length === 0 ? 'bg-slate-700 text-slate-500 border-slate-800' : 'bg-blue-500 text-white border-blue-700 hover:bg-blue-400'} font-bold py-4 px-6 md:px-8 rounded-2xl shadow-lg border-b-4 active:border-b-0 active:translate-y-1 transition-all flex items-center gap-2`}
                    >
                        <RotateCcw className="h-6 w-6" /> Clear
                    </button>
                </div>
            </div>
        </div>
    );
};

export default BeatMaker;
