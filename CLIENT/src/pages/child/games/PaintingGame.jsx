import React, { useRef, useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useGameSession from '../../../hooks/useGameSession';
import { Palette, Eraser, RefreshCw, Save, ArrowLeft } from 'lucide-react';

const colors = [
    '#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF',
    '#FFFF00', '#00FFFF', '#FF00FF', '#FFA500', '#800080',
    '#A52A2A', '#808080'
];

const themes = [
    "Draw your family",
    "Draw a space rocket",
    "Draw your favorite animal",
    "Draw a magical castle",
    "Draw under the sea",
    "Draw a futuristic city"
];

const PaintingStudio = () => {
    const canvasRef = useRef(null);
    const contextRef = useRef(null);
    const { childId } = useParams();
    const navigate = useNavigate();
    const { completeSession } = useGameSession('Creative Painting Studio', 'Talent');

    const [isDrawing, setIsDrawing] = useState(false);
    const [color, setColor] = useState('#000000');
    const [lineWidth, setLineWidth] = useState(5);
    const [isEraser, setIsEraser] = useState(false);
    const [currentTheme, setCurrentTheme] = useState('');
    const [drawCount, setDrawCount] = useState(0);

    useEffect(() => {
        const canvas = canvasRef.current;
        canvas.width = window.innerWidth * 0.8; // Responsive-ish
        canvas.height = window.innerHeight * 0.6;

        const context = canvas.getContext("2d");
        context.lineCap = "round";
        context.strokeStyle = color;
        context.lineWidth = lineWidth;
        contextRef.current = context;

        // Set random theme
        setCurrentTheme(themes[Math.floor(Math.random() * themes.length)]);
    }, []);

    useEffect(() => {
        if (contextRef.current) {
            contextRef.current.strokeStyle = isEraser ? '#FFFFFF' : color;
            contextRef.current.lineWidth = lineWidth;
        }
    }, [color, lineWidth, isEraser]);

    const startDrawing = ({ nativeEvent }) => {
        const { offsetX, offsetY } = nativeEvent;
        contextRef.current.beginPath();
        contextRef.current.moveTo(offsetX, offsetY);
        setIsDrawing(true);
    };

    const finishDrawing = () => {
        contextRef.current.closePath();
        setIsDrawing(false);
        setDrawCount(prev => prev + 1); // Simple activity metric
    };

    const draw = ({ nativeEvent }) => {
        if (!isDrawing) return;
        const { offsetX, offsetY } = nativeEvent;
        contextRef.current.lineTo(offsetX, offsetY);
        contextRef.current.stroke();
    };

    const clearCanvas = () => {
        const canvas = canvasRef.current;
        const context = canvas.getContext("2d");
        context.fillStyle = "white";
        context.fillRect(0, 0, canvas.width, canvas.height);
    };

    const downloadDrawing = () => {
        const canvas = canvasRef.current;
        const image = canvas.toDataURL("image/png");
        const link = document.createElement("a");
        link.href = image;
        link.download = `my_drawing_${Date.now()}.png`;
        link.click();
    };

    const handleExit = async () => {
        await completeSession(
            drawCount > 10 ? 100 : drawCount * 5, // Score based on effort
            'Creative',
            {
                theme: currentTheme,
                brushStrokes: drawCount,
                toolsUsed: ['brush', isEraser ? 'eraser' : null].filter(Boolean)
            }
        );
        navigate(`/child-dashboard/${childId}`);
    };

    return (
        <div className="min-h-screen bg-slate-50 p-4 font-comic">
            {/* Header */}
            <div className="flex items-center justify-between mb-4 bg-white p-4 rounded-2xl shadow-sm border-b-4 border-pink-200">
                <button onClick={handleExit} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-600">
                    <ArrowLeft className="h-8 w-8" />
                </button>
                <div className="text-center">
                    <h1 className="text-2xl font-black text-pink-500 uppercase tracking-wider">🎨 Painting Studio</h1>
                    <p className="text-slate-500 font-bold text-sm">Challenge: {currentTheme}</p>
                </div>
                <button onClick={downloadDrawing} className="p-2 bg-green-100 text-green-600 rounded-full hover:bg-green-200 transition-colors">
                    <Save className="h-6 w-6" />
                </button>
            </div>

            <div className="flex gap-4 h-[calc(100vh-140px)]">
                {/* Toolbar */}
                <div className="w-24 bg-white rounded-2xl shadow-sm border-r-4 border-slate-200 p-4 flex flex-col items-center gap-4 overflow-y-auto">
                    <div className="space-y-2 w-full text-center">
                        <label className="text-xs font-bold text-slate-400 uppercase">Tools</label>
                        <button
                            onClick={() => setIsEraser(false)}
                            className={`w-full p-3 rounded-xl flex justify-center transition-all ${!isEraser ? 'bg-pink-500 text-white shadow-lg scale-105' : 'bg-slate-100 text-slate-400 hover:bg-pink-50'}`}
                        >
                            <Palette className="h-6 w-6" />
                        </button>
                        <button
                            onClick={() => setIsEraser(true)}
                            className={`w-full p-3 rounded-xl flex justify-center transition-all ${isEraser ? 'bg-pink-500 text-white shadow-lg scale-105' : 'bg-slate-100 text-slate-400 hover:bg-pink-50'}`}
                        >
                            <Eraser className="h-6 w-6" />
                        </button>
                        <button
                            onClick={clearCanvas}
                            className="w-full p-3 rounded-xl flex justify-center bg-red-50 text-red-400 hover:bg-red-100 transition-all"
                        >
                            <RefreshCw className="h-6 w-6" />
                        </button>
                    </div>

                    <div className="w-full border-t border-slate-100 pt-4">
                        <label className="text-xs font-bold text-slate-400 uppercase mb-2 block text-center">Size</label>
                        <input
                            type="range"
                            min="1"
                            max="50"
                            value={lineWidth}
                            onChange={(e) => setLineWidth(parseInt(e.target.value))}
                            className="w-full h-32 -rotate-90 origin-center translate-y-8 accent-pink-500 cursor-pointer"
                        />
                    </div>

                    <div className="w-full border-t border-slate-100 pt-20"> {/* Spacing for rotated range */}
                        <label className="text-xs font-bold text-slate-400 uppercase mb-2 block text-center">Colors</label>
                        <div className="flex flex-col gap-2">
                            {colors.map(c => (
                                <button
                                    key={c}
                                    style={{ backgroundColor: c }}
                                    onClick={() => { setColor(c); setIsEraser(false); }}
                                    className={`w-full h-8 rounded-full border-2 transition-transform hover:scale-110 ${color === c && !isEraser ? 'border-primary-500 scale-110 shadow-md' : 'border-transparent'}`}
                                />
                            ))}
                        </div>
                    </div>
                </div>

                {/* Canvas Area */}
                <div className="flex-1 bg-white rounded-3xl shadow-inner-lg border-4 border-slate-100 overflow-hidden flex items-center justify-center relative cursor-crosshair">
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/graphy.png')] opacity-5 pointer-events-none" />
                    <canvas
                        ref={canvasRef}
                        onMouseDown={startDrawing}
                        onMouseUp={finishDrawing}
                        onMouseMove={draw}
                        className="bg-white"
                        style={{ cursor: `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="${Math.max(2, lineWidth / 2)}" fill="${encodeURIComponent(isEraser ? 'white' : color)}"/></svg>') 12 12, auto` }}
                    />
                </div>
            </div>
        </div>
    );
};

export default PaintingStudio;
