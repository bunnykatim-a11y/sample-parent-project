
import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Card from '../components/ui/Card';
import Loader from '../components/ui/Loader';
import { Sparkles, BookOpen, Target, Layers, CheckCircle, Info } from 'lucide-react';

import { useActivity } from '../context/ActivityContext';

const Activities = () => {
    const context = useActivity();
    const activities = context?.activities || [];

    // Debug log to trace context issues
    useEffect(() => {
        if (!context) console.error("ActivityContext is undefined. Ensure App is wrapped in ActivityProvider.");
    }, [context]);

    const [children, setChildren] = useState([]);
    const [selectedChild, setSelectedChild] = useState('');
    const [query, setQuery] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [generating, setGenerating] = useState(false);

    useEffect(() => {
        api.get('/child').then(res => {
            setChildren(res.data);
            if (res.data.length > 0) setSelectedChild(res.data[0]._id);
        }).catch(console.error);
    }, []);

    const handleGenerate = async (e) => {
        e.preventDefault();
        if (!selectedChild || !query) return;

        setGenerating(true);
        setResult(null);
        try {
            const { data } = await api.post('/ai/activity', { childId: selectedChild, query });
            setResult(data);
        } catch (err) {
            console.error(err);
            alert("Failed to generate activity. Please try again.");
        } finally {
            setGenerating(false);
        }
    };

    return (
        <div className="space-y-8 animate-fade-in pb-10">
            <div className="flex flex-col">
                <h1 className="text-3xl font-heading font-bold text-slate-900 tracking-tight flex items-center gap-2">
                    <Sparkles className="h-8 w-8 text-primary-500" /> AI Activity Generator
                </h1>
                <p className="text-slate-500 mt-2 max-w-2xl">
                    Create personalized learning activities tailored to your child's interests and developmental needs in seconds.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white rounded-2xl shadow-soft border border-slate-100 p-6">
                        <h2 className="text-lg font-heading font-bold text-slate-900 mb-4">Activity Parameters</h2>
                        <form onSubmit={handleGenerate} className="space-y-5">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Target Child</label>
                                <div className="relative">
                                    <select
                                        className="w-full bg-slate-50 rounded-xl border-slate-200 text-slate-700 font-medium py-3 px-4 focus:ring-2 focus:ring-primary-100 focus:border-primary-500 transition-all appearance-none"
                                        value={selectedChild}
                                        onChange={(e) => setSelectedChild(e.target.value)}
                                    >
                                        <option value="">Select a child...</option>
                                        {children.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                                    </select>
                                    <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-slate-500">
                                        <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" fillRule="evenodd"></path></svg>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Goal or Interest</label>
                                <textarea
                                    className="w-full bg-slate-50 rounded-xl border-slate-200 text-slate-700 py-3 px-4 focus:ring-2 focus:ring-primary-100 focus:border-primary-500 transition-all h-40 resize-none placeholder:text-slate-400"
                                    placeholder="e.g. He struggles with fractions but loves pizza. Create a fun math activity involving cooking or sharing."
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    required
                                />
                                <p className="text-xs text-slate-400 mt-2 text-right">Be specific for better results</p>
                            </div>

                            <button
                                type="submit"
                                disabled={generating || !selectedChild}
                                className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3.5 px-6 rounded-xl shadow-lg shadow-primary-500/30 transform active:scale-95 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {generating ? <><Loader className="h-5 w-5 animate-spin" /> Generating Magic...</> : <><Sparkles className="h-5 w-5" /> Generate Activity</>}
                            </button>
                        </form>
                    </div>

                    <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
                        <div className="flex items-start gap-3">
                            <Info className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                            <div>
                                <h4 className="text-sm font-bold text-blue-900">Pro Tip</h4>
                                <p className="text-sm text-blue-700 mt-1 leading-relaxed">
                                    Try combining a challenging subject with a favorite hobby. For example: "Practice spelling using items found in nature."
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-2">
                    {result ? (
                        <div className="bg-white rounded-2xl shadow-soft border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-700">
                            <div className="bg-gradient-to-r from-primary-600 to-secondary-600 p-8 text-white relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-8 opacity-10">
                                    <Sparkles className="h-64 w-64 transform rotate-12" />
                                </div>
                                <div className="relative z-10">
                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-bold backdrop-blur-sm mb-4 border border-white/20">
                                        <Sparkles className="h-3 w-3" /> AI Generated
                                    </div>
                                    <h2 className="text-3xl font-heading font-bold mb-2">{result.activityName}</h2>
                                    <p className="text-primary-100 text-lg font-medium">{result.learningObjective}</p>
                                </div>
                            </div>

                            <div className="p-8 space-y-8">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div>
                                        <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                                            <Layers className="h-5 w-5 text-primary-500" /> Materials Needed
                                        </h4>
                                        <ul className="space-y-2">
                                            {result.materialsNeeded?.map((m, i) => (
                                                <li key={i} className="flex items-start gap-3 text-slate-600 bg-slate-50 p-2 rounded-lg">
                                                    <div className="h-1.5 w-1.5 rounded-full bg-primary-400 mt-2 shrink-0" />
                                                    <span className="text-sm">{m}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                                            <Target className="h-5 w-5 text-secondary-500" /> Skills Targeted
                                        </h4>
                                        <div className="flex flex-wrap gap-2">
                                            {result.skillsTargeted?.map((s, i) => (
                                                <span key={i} className="px-3 py-1.5 bg-secondary-50 text-secondary-700 border border-secondary-100 rounded-lg text-sm font-semibold shadow-sm">
                                                    {s}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="border-t border-slate-100 pt-8">
                                    <h4 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                                        <BookOpen className="h-5 w-5 text-slate-400" /> Step-by-Step Instructions
                                    </h4>
                                    <div className="space-y-6">
                                        {result.steps?.map((step, i) => (
                                            <div key={i} className="flex gap-4 group">
                                                <div className="flex-shrink-0 flex items-center justify-center h-8 w-8 rounded-full bg-primary-50 text-primary-600 font-bold border border-primary-100 group-hover:bg-primary-600 group-hover:text-white transition-colors">
                                                    {i + 1}
                                                </div>
                                                <p className="text-slate-600 leading-relaxed mt-1 group-hover:text-slate-800 transition-colors">{step}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100 flex gap-4">
                                <div className="p-3 bg-amber-100 rounded-xl text-amber-600 h-fit">
                                    <CheckCircle className="h-6 w-6" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-amber-900 mb-1">Why this helps development</h4>
                                    <p className="text-sm text-amber-800 leading-relaxed">{result.whyThisHelps}</p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="h-full min-h-[500px] flex flex-col items-center justify-center text-center bg-white rounded-2xl shadow-soft border border-slate-100 p-12 relative overflow-hidden group">
                            <div className="absolute inset-0 bg-slate-50/50 pattern-grid-lg opacity-20" />
                            <div className="relative z-10 flex flex-col items-center animate-float">
                                <div className="h-24 w-24 bg-primary-50 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
                                    <Sparkles className="h-12 w-12 text-primary-300" />
                                </div>
                                <h3 className="text-xl font-heading font-bold text-slate-900 mb-2">Ready to create magic!</h3>
                                <p className="text-slate-500 max-w-sm mx-auto">
                                    Select a child from the list and describe what you'd like to work on. Our AI will handle the rest.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Activity History Section */}
            <div className="mt-12 border-t border-slate-200 pt-10">
                <h2 className="text-2xl font-heading font-bold text-slate-900 mb-6">Recent Activity History</h2>
                <div className="bg-white rounded-2xl shadow-soft border border-slate-100 overflow-hidden">
                    {activities.length > 0 ? (
                        <div className="divide-y divide-slate-100">
                            {activities.slice(0, 10).map((activity, index) => (
                                <div key={index} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                                            {(activity.score || 0) > 0 ? '+' + activity.score : <CheckCircle className="h-5 w-5" />}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-slate-800">{activity.gameName || 'Activity'}</h4>
                                            <p className="text-sm text-slate-500">
                                                {new Date(activity.timestamp).toLocaleDateString()} at {new Date(activity.timestamp).toLocaleTimeString()}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className="inline-block px-3 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded-full">
                                            {activity.activityType}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="p-8 text-center text-slate-500">
                            No activities recorded yet.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Activities;
