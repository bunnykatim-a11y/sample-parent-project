import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Palette, Music, Eraser, Trash, Download, Timer } from 'lucide-react';
import useGameSession from '../../../hooks/useGameSession';

const prompts = [
    "Draw a dancing robot!",
    "Draw a cat playing guitar!",
    "Draw your dream spaceship!",
    "Draw a monster eating pizza!",
    "Draw a castle in the clouds!"
];

const DrawingJam = () => {
    const navigate = useNavigate();
    const { completeSession, childId } = useGameSession('Drawing Jam', 'Talent');
    const canvasRef = useRef(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [color, setColor] = useState('#000000');
    const [brushSize, setBrushSize] = useState(5);
    const [isEraser, setIsEraser] = useState(false);
    const [timeLeft, setTimeLeft] = useState(60);
    const [prompt, setPrompt] = useState(prompts[0]);
    const [isPlaying, setIsPlaying] = useState(true);

    useEffect(() => {
        setPrompt(prompts[Math.floor(Math.random() * prompts.length)]);
        // Setup timer
        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    setIsPlaying(false);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        canvas.width = canvas.parentElement.offsetWidth;
        canvas.height = canvas.parentElement.offsetHeight;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height); // White background
    }, []);

    const startDrawing = (e) => {
        if (!isPlaying) return;
        const { offsetX, offsetY } = e.nativeEvent;
        const ctx = canvasRef.current.getContext('2d');
        ctx.beginPath();
        ctx.moveTo(offsetX, offsetY);
        setIsDrawing(true);
    };

    const draw = (e) => {
        if (!isDrawing || !isPlaying) return;
        const { offsetX, offsetY } = e.nativeEvent;
        const ctx = canvasRef.current.getContext('2d');
        ctx.lineTo(offsetX, offsetY);
        ctx.strokeStyle = isEraser ? '#ffffff' : color;
        ctx.lineWidth = brushSize;
        ctx.stroke();
    };

    const stopDrawing = () => {
        const ctx = canvasRef.current.getContext('2d');
        ctx.closePath();
        setIsDrawing(false);
    };

    const clearCanvas = () => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    };

    const handleExit = async () => {
        // In a real app, upload canvas as base64
        await completeSession(timeLeft === 0 ? 100 : 50, 'Artist', { prompt });
        navigate('/child-dashboard/' + (childId === 'guest' ? 'guest' : childId));
    };

    return (
        <div className="min-h-screen bg-cyan-100 p-4 flex flex-col font-comic">
            {/* Header */}
            <div className="flex justify-between items-center mb-4">
                <button onClick={handleExit} className="bg-white p-2 rounded-full shadow-md hover:bg-slate-100"><ArrowLeft className="h-6 w-6 text-slate-600" /></button>
                <div className="bg-white px-6 py-2 rounded-full shadow-md border-2 border-cyan-300">
                    <h1 className="text-xl font-black text-cyan-600 flex items-center gap-2">
                        <Palette className="h-6 w-6" /> Creative Jam
                    </h1>
                </div>
                <div className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-white shadow-md ${timeLeft < 10 ? 'bg-red-500 animate-pulse' : 'bg-cyan-500'}`}>
                    <Timer className="h-5 w-5" /> {timeLeft}s
                </div>
            </div>

            {/* Prompt Banner */}
            <div className="bg-yellow-300 text-yellow-900 font-black text-center py-3 rounded-2xl shadow-md mb-4 rotate-1 border-b-4 border-yellow-500">
                🎨 CHALLENGE: {prompt}
            </div>

            {/* Canvas Container */}
            <div className="flex-1 bg-white rounded-3xl shadow-xl overflow-hidden relative cursor-crosshair border-4 border-slate-200">
                <canvas
                    ref={canvasRef}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    className="w-full h-full touch-none"
                />
            </div>

            {/* Toolbar */}
            <div className="mt-4 bg-white rounded-2xl p-4 shadow-lg flex items-center justify-between gap-4 overflow-x-auto">
                <div className="flex gap-2">
                    {['#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500'].map(c => (
                        <button
                            key={c}
                            onClick={() => { setColor(c); setIsEraser(false); }}
                            className={`h-10 w-10 rounded-full border-4 transition-transform hover:scale-110 ${color === c && !isEraser ? 'border-slate-800 scale-110' : 'border-transparent'}`}
                            style={{ backgroundColor: c }}
                        />
                    ))}
                </div>

                <div className="flex gap-4 border-l border-slate-200 pl-4">
                    <button
                        onClick={() => setIsEraser(!isEraser)}
                        className={`p-3 rounded-xl transition-all ${isEraser ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                    >
                        <Eraser className="h-6 w-6" />
                    </button>
                    <button
                        onClick={clearCanvas}
                        className="p-3 bg-red-100 text-red-600 rounded-xl hover:bg-red-200 transition-colors"
                    >
                        <Trash className="h-6 w-6" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DrawingJam;
