import React, { useRef, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Smile, Check, Loader2, ScanFace } from 'lucide-react';
import * as faceapi from 'face-api.js';
import useGameSession from '../../../hooks/useGameSession';

const emotions = [
    { label: "Happy", emoji: "😊", color: "text-yellow-400" },
    { label: "Surprised", emoji: "😲", color: "text-blue-400" },
    { label: "Angry", emoji: "😠", color: "text-red-400" },
    { label: "Sad", emoji: "😢", color: "text-blue-600" },
    { label: "Silly", emoji: "🤪", color: "text-purple-400" },
    { label: "Excited", emoji: "🤩", color: "text-orange-400" },
];

const EmotionGame = () => {
    const navigate = useNavigate();
    const { completeSession, childId } = useGameSession('Emotion Explorer', 'Talent');
    const videoRef = useRef(null);

    // State
    const [targetEmotion, setTargetEmotion] = useState(emotions[0]);
    const [detectedEmotion, setDetectedEmotion] = useState(null);
    const [confidence, setConfidence] = useState(0);
    const [isModelsLoaded, setIsModelsLoaded] = useState(false);
    const [isCameraReady, setIsCameraReady] = useState(false);
    const [cameraError, setCameraError] = useState(null); // Added error state
    const [gameState, setGameState] = useState('detecting');
    const [score, setScore] = useState(0);
    const [consecutiveMatches, setConsecutiveMatches] = useState(0);

    // Refs for performance loop
    const requestRef = useRef();
    const timeoutRef = useRef(); // Added for timer cleanup
    const isMountedRef = useRef(true); // Added for strict mode safety
    const consecutiveMatchesRef = useRef(0);
    const gameStateRef = useRef('detecting');
    const targetEmotionRef = useRef(emotions[0]);

    // Keep refs in sync with state for the loop
    useEffect(() => {
        gameStateRef.current = gameState;
        targetEmotionRef.current = targetEmotion;
    }, [gameState, targetEmotion]);

    // Load Models
    useEffect(() => {
        const loadModels = async () => {
            try {
                await Promise.all([
                    faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
                    faceapi.nets.faceExpressionNet.loadFromUri('/models')
                ]);
                setIsModelsLoaded(true);
            } catch (err) {
                console.error("Failed to load face-api models:", err);
                setCameraError("Failed to load AI models. Please check your connection.");
            }
        };
        loadModels();
    }, []);

    // Camera Lifecycle & Cleanup
    useEffect(() => {
        if (!isModelsLoaded) return;

        isMountedRef.current = true;
        let stream = null;

        const initCamera = async () => {
            try {
                stream = await navigator.mediaDevices.getUserMedia({
                    video: { width: 640, height: 480, facingMode: "user" }
                });

                // Only set state if still mounted
                if (isMountedRef.current && videoRef.current) {
                    videoRef.current.srcObject = stream;
                    videoRef.current.onloadedmetadata = () => {
                        if (isMountedRef.current) setIsCameraReady(true);
                    };
                } else {
                    // Stop tracks immediately if unmounted during initialization
                    stream.getTracks().forEach(track => track.stop());
                }
            } catch (err) {
                console.error("Camera error:", err);
                if (isMountedRef.current) {
                    setCameraError("Oops! We need camera access for you to play.");
                }
            }
        };

        initCamera();

        return () => {
            isMountedRef.current = false;
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
            if (videoRef.current) {
                videoRef.current.srcObject = null;
            }
            if (requestRef.current) cancelAnimationFrame(requestRef.current);
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, [isModelsLoaded]);

    // Optimized Detection Loop (RAF)
    useEffect(() => {
        if (!isCameraReady || cameraError || !videoRef.current) return;

        let lastTime = 0;
        const fpsInterval = 100; // Run AI every 100ms (10fps)

        const loop = async (timestamp) => {
            if (!isMountedRef.current) return;

            if (!lastTime) lastTime = timestamp;
            const elapsed = timestamp - lastTime;

            if (elapsed > fpsInterval && gameStateRef.current === 'detecting') {
                try {
                    // Real Face Detection
                    const detections = await faceapi.detectSingleFace(
                        videoRef.current,
                        new faceapi.TinyFaceDetectorOptions()
                    ).withFaceExpressions();

                    if (detections) {
                        // Find the highest confidence emotion
                        let maxEmotion = "neutral";
                        let maxConfidence = 0;
                        const expressions = detections.expressions;

                        // Map face-api emotions to our game labels
                        const emotionMap = {
                            happy: "Happy",
                            surprised: "Surprised",
                            angry: "Angry",
                            sad: "Sad",
                            fearful: "Silly", // Map fearful to Silly for the game
                            disgusted: "Silly", // Map disgusted to Silly for the game
                            neutral: "Neutral"
                        };

                        Object.keys(expressions).forEach(e => {
                            if (expressions[e] > maxConfidence) {
                                maxConfidence = expressions[e];
                                maxEmotion = emotionMap[e] || "Neutral";
                            }
                        });

                        // Treat 'Excited' as a very high confidence 'Happy' + 'Surprised' composite if needed,
                        // but for now map it to Happy to ensure it's achievable
                        if (targetEmotionRef.current.label === "Excited") {
                            if ((expressions.happy > 0.6 && expressions.surprised > 0.3) || expressions.happy > 0.8) {
                                maxEmotion = "Excited";
                                maxConfidence = Math.max(expressions.happy, expressions.surprised);
                            }
                        }

                        // Batch state updates to minimize renders
                        setDetectedEmotion(prev => prev !== maxEmotion ? maxEmotion : prev);
                        setConfidence(prev => Math.abs(prev - maxConfidence) > 0.05 ? maxConfidence : prev);

                        // 1. Ignore low confidence
                        if (maxConfidence < 0.6) {
                            if (consecutiveMatchesRef.current !== 0) {
                                setConsecutiveMatches(0);
                                consecutiveMatchesRef.current = 0;
                            }
                        } else {
                            // 2. Check match with high confidence (0.70)
                            if (maxEmotion === targetEmotionRef.current.label && maxConfidence > 0.70) {
                                consecutiveMatchesRef.current += 1;
                                setConsecutiveMatches(consecutiveMatchesRef.current);

                                if (consecutiveMatchesRef.current >= 3) { // 3 checks * 100ms = 300ms trigger time
                                    handleSuccess();
                                    consecutiveMatchesRef.current = 0;
                                }
                            } else {
                                if (consecutiveMatchesRef.current !== 0) {
                                    consecutiveMatchesRef.current = 0;
                                    setConsecutiveMatches(0);
                                }
                            }
                        }
                    } else {
                        // No face detected
                        setDetectedEmotion(prev => prev !== null ? null : prev);
                        if (consecutiveMatchesRef.current !== 0) {
                            consecutiveMatchesRef.current = 0;
                            setConsecutiveMatches(0);
                        }
                    }
                } catch (err) {
                    console.error("Face detection error:", err);
                }

                lastTime = timestamp;
            }

            requestRef.current = requestAnimationFrame(loop);
        };

        requestRef.current = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(requestRef.current);
    }, [isCameraReady, cameraError]);


    const handleSuccess = useCallback(() => {
        if (gameStateRef.current === 'success') return;

        setGameState('success');
        gameStateRef.current = 'success';

        setScore(prev => prev + 10);

        // Store timeout ID for cleanup
        timeoutRef.current = setTimeout(() => {
            if (isMountedRef.current) {
                nextEmotion();
            }
        }, 1500);
    }, []);

    const nextEmotion = useCallback(() => {
        setGameState('detecting');
        setDetectedEmotion(null);
        setConfidence(0);
        consecutiveMatchesRef.current = 0;
        setConsecutiveMatches(0);
        setTargetEmotion(emotions[Math.floor(Math.random() * emotions.length)]);
    }, []);

    const handleExit = async () => {
        await completeSession(score, 'Actor', { emotionsPracticed: score / 10 });
        navigate('/child-dashboard/' + (childId === 'guest' ? 'guest' : childId));
    };

    return (
        <div className="min-h-screen bg-yellow-400 p-6 flex flex-col font-comic">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <button onClick={handleExit} className="bg-white p-3 rounded-full shadow-lg hover:scale-110 transition-transform">
                    <ArrowLeft className="h-8 w-8 text-yellow-600" />
                </button>
                <div className="bg-white/20 px-6 py-2 rounded-2xl border-2 border-white/40">
                    <h1 className="text-3xl font-black text-white drop-shadow-md flex items-center gap-3">
                        <Smile className="h-8 w-8" /> Emotion Actor
                    </h1>
                </div>
                <div className="bg-white px-4 py-2 rounded-xl font-black text-yellow-600 border-2 border-yellow-200">
                    {score} pts
                </div>
            </div>

            <div className="flex-1 max-w-5xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-8 align-items-center">
                {/* Target Emotion Card */}
                <div className="bg-white rounded-[3rem] p-10 flex flex-col items-center justify-center shadow-xl border-b-8 border-slate-100 relative overflow-hidden transition-all duration-500">
                    {gameState === 'success' ? (
                        <div className="animate-in zoom-in duration-300 text-center">
                            <Check className="h-32 w-32 text-green-500 mx-auto mb-4 animate-bounce" />
                            <h2 className="text-4xl font-black text-green-600">Great Job!</h2>
                        </div>
                    ) : (
                        <>
                            <h2 className="text-2xl font-bold text-slate-400 uppercase tracking-widest mb-4">Make a face...</h2>
                            <div className="text-9xl mb-6 animate-bounce">{targetEmotion.emoji}</div>
                            <h3 className={`text-6xl font-black ${targetEmotion.color} drop-shadow-sm`}>{targetEmotion.label}</h3>
                            <p className="mt-8 text-slate-400 font-bold animate-pulse">Waiting for camera...</p>
                        </>
                    )}
                </div>

                {/* Camera Feed */}
                <div className="bg-slate-900 rounded-[3rem] overflow-hidden shadow-2xl relative border-8 border-white h-[400px] md:h-auto">
                    <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-cover transform scale-x-[-1]"
                    />

                    {/* Overlay */}
                    <div className="absolute inset-0 pointer-events-none p-6 flex flex-col justify-between">
                        <div className="flex justify-between items-start">
                            <div className="bg-black/50 backdrop-blur-md px-4 py-2 rounded-xl text-white font-bold flex items-center gap-2">
                                {gameState === 'detecting' ? (
                                    <><ScanFace className="animate-pulse text-yellow-400" /> Scanning...</>
                                ) : (
                                    <><Check className="text-green-400" /> Match!</>
                                )}
                            </div>
                        </div>

                        {detectedEmotion && (
                            <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl self-center mb-10 shadow-lg animate-in slide-in-from-bottom text-center">
                                <p className="text-slate-500 text-xs font-bold uppercase mb-1">I see...</p>
                                <p className="text-3xl font-black text-slate-800">{detectedEmotion}</p>
                                {gameState === 'detecting' && detectedEmotion === targetEmotion.label && confidence > 0.80 && (
                                    <div className="flex gap-1 justify-center mt-2">
                                        {[...Array(3)].map((_, i) => (
                                            <div key={i} className={`h-3 w-8 rounded-full transition-all duration-300 ${i < consecutiveMatches ? 'bg-green-500 scale-110 shadow-[0_0_10px_rgba(34,197,94,0.8)]' : 'bg-slate-200'}`} />
                                        ))}
                                    </div>
                                )}
                                {detectedEmotion && (
                                    <p className="text-[10px] text-slate-400 mt-1 font-mono">
                                        {(confidence * 100).toFixed(0)}% Conf
                                    </p>
                                )}
                            </div>
                        )}
                    </div>

                    {(!isCameraReady || !isModelsLoaded) && !cameraError && (
                        <div className="absolute inset-0 bg-slate-900 flex flex-col items-center justify-center text-white p-6 text-center z-10">
                            <Loader2 className="h-10 w-10 animate-spin text-yellow-500 mb-4" />
                            <p className="font-bold text-slate-300">{!isModelsLoaded ? "Loading AI Brain..." : "Warming up camera..."}</p>
                        </div>
                    )}

                    {cameraError && (
                        <div className="absolute inset-0 bg-slate-900 flex flex-col items-center justify-center text-white p-8 text-center bg-opacity-95 z-50">
                            <div className="bg-red-500/20 p-6 rounded-3xl border-2 border-red-500/50 max-w-sm">
                                <ScanFace className="h-16 w-16 text-red-400 mx-auto mb-4" />
                                <h3 className="text-xl font-black text-red-300 mb-2">Camera Blocked</h3>
                                <p className="text-slate-300 text-sm">{cameraError}</p>
                                <button
                                    onClick={() => window.location.reload()}
                                    className="mt-6 bg-red-500 text-white font-bold py-2 px-6 rounded-full hover:bg-red-600 transition-colors w-full"
                                >
                                    Retry
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default EmotionGame;
