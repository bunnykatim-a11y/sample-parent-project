
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../components/ui/Card';
import { Gamepad2, BookOpen, MessageCircle, Star } from 'lucide-react';
import api from '../../services/api';

const ChildHome = () => {
    const navigate = useNavigate();
    const [children, setChildren] = useState([]);

    useEffect(() => {
        api.get('/child/public/list').then(res => {
            setChildren(res.data);
        }).catch(() => { });
    }, []);

    // If no children, show prompt
    if (children.length === 0) {
        return (
            <div className="text-center py-20 bg-white/50 rounded-[3rem] p-8 max-w-2xl mx-auto border-4 border-dashed border-orange-200">
                <h2 className="text-3xl font-black text-slate-600 mb-6">Ask your parent to create a profile first!</h2>
                <button onClick={() => navigate('/')} className="px-8 py-4 bg-orange-500 text-white font-bold rounded-2xl hover:bg-orange-600 shadow-lg text-xl hover:scale-105 transition-all">
                    Go Back Home
                </button>
            </div>
        );
    }

    // Default view: Child Selection
    return (
        <div className="text-center py-12">
            <div className="inline-block p-4 bg-white rounded-[2rem] shadow-soft mb-8 rotate-1">
                <h1 className="text-4xl font-black text-orange-500 tracking-tight">Who is playing today?</h1>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
                {children.map(child => (
                    <div key={child._id}
                        className="group cursor-pointer bg-white rounded-[2.5rem] p-6 shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 border-b-8 border-orange-200 hover:border-orange-400"
                        onClick={() => navigate(`/child-dashboard/${child._id}`)}>
                        <div className="h-36 w-36 bg-orange-100 rounded-full mx-auto mb-6 flex items-center justify-center text-6xl shadow-inner group-hover:scale-110 transition-transform">
                            🦁
                        </div>
                        <h2 className="text-3xl font-black text-slate-800 mb-2">{child.name}</h2>
                        <span className="inline-block px-4 py-1.5 bg-orange-50 text-orange-600 rounded-full font-bold text-lg">
                            {child.age} Years Old
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ChildHome;
