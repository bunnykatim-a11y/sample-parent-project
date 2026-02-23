import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Music, Activity, Star } from 'lucide-react';
import useGameSession from '../../../hooks/useGameSession';

const RhythmTap = () => {
    const navigate = useNavigate();
    const { completeSession, childId } = useGameSession('Rhythm Tap', 'Talent');
    const [score, setScore] = useState(0);
    const [beats, setBeats] = useState([]);
    const [gameActive, setGameActive] = useState(false);
    const [message, setMessage] = useState("Ready?");

    const startGame = () => {
        setGameActive(true);
        setScore(0);
        setMessage("GO!");
        generateBeats();
    };

    const generateBeats = () => {
        let count = 0;
        const interval = setInterval(() => {
            const lane = Math.floor(Math.random() * 3); // 0, 1, 2
            const id = Date.now() + Math.random();
            setBeats(prev => [...prev, { id, lane, top: 0 }]);

            count++;
            if (count > 20) {
                clearInterval(interval);
                setTimeout(() => setGameActive(false), 3000); // End game buffer
            }
        }, 800);
    };

    // Game loop for moving beats
    useEffect(() => {
        if (!gameActive) return;
        const loop = setInterval(() => {
            setBeats(prev => prev.map(b => ({ ...b, top: b.top + 2 })).filter(b => b.top < 100)); // Remove if missed
        }, 16); // ~60fps
        return () => clearInterval(loop);
    }, [gameActive]);

    const handleTap = (lane) => {
        // Find beat in catch zone (80-95%)
        const hit = beats.find(b => b.lane === lane && b.top > 75 && b.top < 95);
        if (hit) {
            setScore(prev => prev + 10);
            setBeats(prev => prev.filter(b => b.id !== hit.id));
            // Visual feedback could go here
        }
    };

    const handleExit = async () => {
        await completeSession(score, 'Rhythm Rookie', { maxCombo: 0 });
        navigate('/child-dashboard/' + (childId === 'guest' ? 'guest' : childId));
    };

    return (
        <div className="min-h-screen bg-violet-900 flex flex-col font-comic overflow-hidden relative">
            <div className="flex justify-between items-center p-6 z-10">
                <button onClick={handleExit} className="bg-white/20 p-3 rounded-full hover:bg-white/30"><ArrowLeft className="h-8 w-8 text-white" /></button>
                <div className="text-white font-black text-2xl">Score: {score}</div>
                <div className="w-14" />
            </div>

            {!gameActive ? (
                <div className="flex-1 flex flex-col items-center justify-center z-10">
                    <h1 className="text-6xl font-black text-white mb-8 animate-bounce">Rhythm Tap</h1>
                    <button onClick={startGame} className="bg-pink-500 hover:bg-pink-600 text-white font-bold text-3xl py-6 px-12 rounded-full shadow-lg border-b-8 border-pink-700 active:translate-y-1 active:border-b-0 transition-all">
                        START DANCING!
                    </button>
                </div>
            ) : (
                <div className="flex-1 relative flex justify-center gap-4 max-w-md mx-auto w-full h-full pb-20">
                    {[0, 1, 2].map(lane => (
                        <div key={lane} className="flex-1 bg-white/10 relative border-x-2 border-white/20 h-full">
                            <div className="absolute bottom-4 left-2 right-2 h-20 border-4 border-white/50 rounded-xl" /> {/* Catch Zone */}

                            {/* Tap Button at bottom */}
                            <button
                                onMouseDown={() => handleTap(lane)}
                                className="absolute bottom-4 left-2 right-2 h-20 bg-violet-600/50 hover:bg-violet-500/80 rounded-xl active:bg-violet-400 transition-colors z-20"
                            />

                            {/* Falling Beats */}
                            {beats.filter(b => b.lane === lane).map(beat => (
                                <div
                                    key={beat.id}
                                    className="absolute left-2 right-2 h-16 bg-gradient-to-b from-pink-400 to-purple-500 rounded-full shadow-lg border-2 border-white"
                                    style={{ top: `${beat.top}%` }}
                                >
                                    <Star className="h-6 w-6 text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-spin-slow" />
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default RhythmTap;
