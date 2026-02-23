import React, { useState, useRef, useEffect } from 'react';
import api from '../../services/api';
import { Send, User, Bot, Loader2, Sparkles } from 'lucide-react';

const ChildChat = () => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const bottomRef = useRef(null);

    useEffect(() => {
        // Initial greeting
        setMessages([{ role: 'model', text: "Hi! I'm your AI friend. Let's talk about anything you like!" }]);
    }, []);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const sendMessage = async (e) => {
        e.preventDefault();
        const childId = localStorage.getItem('activeChildId');
        if (!input.trim() || !childId) return;

        const userMsg = input;
        setInput('');
        setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
        setLoading(true);

        try {
            // Need a chat endpoint that accepts history
            // Simulating simple response or using the chatSafe service
            // The service is `chatSafe(childProfile, message, history)`
            // We need a route for this: endpoint `/ ai / chat`
            const history = messages.map(m => ({
                role: m.role === 'model' ? 'model' : 'user',
                parts: [{ text: m.text }]
            }));

            const { data } = await api.post('/ai/chat', {
                childId,
                message: userMsg,
                history
            });

            setMessages(prev => [...prev, { role: 'model', text: data.response }]);

            // Log interaction
            await api.post('/analytics/log', {
                childId,
                type: 'chat',
                title: 'Chat Session',
                duration: 10,
                score: 1
            });

        } catch (err) {
            console.error(err);
            setMessages(prev => [...prev, { role: 'model', text: "I'm having trouble hearing you. Can you say that again?" }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto h-[80vh] flex flex-col bg-white rounded-[3rem] shadow-2xl overflow-hidden border-8 border-green-200 relative animate-fade-in">
            <div className="bg-green-400 p-5 text-white text-center shadow-md z-10 flex items-center justify-center gap-3">
                <Sparkles className="h-6 w-6 text-yellow-300 animate-spin-slow" />
                <h1 className="text-2xl font-black tracking-wide">My AI Best Buddy</h1>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#F0FDF4] bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]">
                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate - slide -in `}>
                        <div className={`flex items - end max - w - [85 %] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} `}>
                            <div className={`h - 12 w - 12 rounded - full flex items - center justify - center shrink - 0 border - 2 border - white shadow - sm ${msg.role === 'user' ? 'bg-blue-200 ml-3' : 'bg-green-200 mr-3'} `}>
                                {msg.role === 'user' ? <User className="text-blue-600 h-7 w-7" /> : <Bot className="text-green-600 h-7 w-7" />}
                            </div>
                            <div className={`p - 5 rounded - [2rem] text - lg font - medium shadow - sm leading - relaxed ${msg.role === 'user'
                                    ? 'bg-blue-500 text-white rounded-br-sm'
                                    : 'bg-white text-slate-700 border-2 border-green-100 rounded-bl-sm'
                                } `}>
                                {msg.text}
                            </div>
                        </div>
                    </div>
                ))}
                {loading && (
                    <div className="flex justify-start">
                        <div className="flex items-center space-x-3 bg-white p-4 rounded-[2rem] border-2 border-green-100 shadow-sm ml-16">
                            <Loader2 className="h-6 w-6 animate-spin text-green-500" />
                            <span className="text-green-500 font-bold">Thinking...</span>
                        </div>
                    </div>
                )}
                <div ref={bottomRef} />
            </div>

            <form onSubmit={sendMessage} className="p-4 bg-white border-t border-slate-100 flex gap-3 items-center">
                <input
                    type="text"
                    className="flex-1 border-4 border-slate-100 rounded-full px-8 py-4 focus:outline-none focus:border-green-400 focus:bg-green-50 transition-all text-xl font-medium placeholder:text-slate-300 text-slate-700"
                    placeholder="Type something here..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    disabled={loading}
                    autoFocus
                />
                <button
                    type="submit"
                    disabled={!input.trim() || loading}
                    className="bg-green-500 hover:bg-green-600 text-white h-16 w-16 rounded-full shadow-lg shadow-green-500/20 transition-all transform active:scale-90 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:rotate-12"
                >
                    <Send className="h-7 w-7 ml-0.5" />
                </button>
            </form>
        </div>
    );
};

export default ChildChat;
