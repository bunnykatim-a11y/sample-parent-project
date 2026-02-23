
import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Card from '../components/ui/Card';
import Loader from '../components/ui/Loader';
import { Brain, TrendingUp, AlertCircle, CheckCircle, Smartphone, Lightbulb } from 'lucide-react';

import { useActivity } from '../context/ActivityContext';

const Insights = () => {
    const { getActivitiesByChild } = useActivity();
    const [children, setChildren] = useState([]);
    const [selectedChild, setSelectedChild] = useState('');
    const [feedback, setFeedback] = useState('');
    const [insight, setInsight] = useState(null);
    const [generating, setGenerating] = useState(false);

    useEffect(() => {
        api.get('/child').then(res => {
            setChildren(res.data);
            if (res.data.length > 0) setSelectedChild(res.data[0]._id);
        }).catch(console.error);
    }, []);

    const handleAnalyze = async (e) => {
        e.preventDefault();
        if (!selectedChild || !feedback) return;

        setGenerating(true);
        setInsight(null);
        try {
            const { data } = await api.post('/ai/insight', { childId: selectedChild, feedback });
            setInsight(data);
        } catch (err) {
            console.error(err);
            alert("Failed to analyze insight.");
        } finally {
            setGenerating(false);
        }
    };

    return (
        <div className="space-y-8 animate-fade-in pb-10">
            <div className="flex flex-col">
                <h1 className="text-3xl font-heading font-bold text-slate-900 tracking-tight flex items-center gap-2">
                    <Brain className="h-8 w-8 text-primary-500" /> Development Insights
                </h1>
                <p className="text-slate-500 mt-2 max-w-2xl">
                    Log observations to get actionable advice on your child's behavior and development.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white rounded-2xl shadow-soft border border-slate-100 p-6">
                        <h2 className="text-lg font-heading font-bold text-slate-900 mb-4">Log Observation</h2>
                        <form onSubmit={handleAnalyze} className="space-y-5">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Select Child</label>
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
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">What happened?</label>
                                <textarea
                                    className="w-full bg-slate-50 rounded-xl border-slate-200 text-slate-700 py-3 px-4 focus:ring-2 focus:ring-primary-100 focus:border-primary-500 transition-all h-40 resize-none placeholder:text-slate-400"
                                    placeholder="e.g. She got frustrated when trying to tie her shoes, threw the shoe across the room, and started crying."
                                    value={feedback}
                                    onChange={(e) => setFeedback(e.target.value)}
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={generating || !selectedChild}
                                className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3.5 px-6 rounded-xl shadow-lg shadow-primary-500/30 transform active:scale-95 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {generating ? <><Loader className="h-5 w-5 animate-spin" /> Analyzing Behavior...</> : <><Brain className="h-5 w-5" /> Analyze Insight</>}
                            </button>
                        </form>
                    </div>

                    <div className="bg-purple-50 rounded-2xl p-6 border border-purple-100">
                        <div className="flex items-start gap-3">
                            <Lightbulb className="h-5 w-5 text-purple-600 shrink-0 mt-0.5" />
                            <div>
                                <h4 className="text-sm font-bold text-purple-900">How it works</h4>
                                <p className="text-sm text-purple-700 mt-1 leading-relaxed">
                                    Our AI analyzes emotional patterns and developmental milestones to suggest age-appropriate responses and activities.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-2">
                    {insight ? (
                        <div className="bg-white rounded-2xl shadow-soft border border-slate-100 animate-in fade-in slide-in-from-bottom-8 duration-500 overflow-hidden">
                            <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                                <h2 className="text-xl font-heading font-bold text-slate-900">Analysis Result</h2>
                                <p className="text-sm text-slate-500 mt-1">Based on your observation of {children.find(c => c._id === selectedChild)?.name}</p>
                            </div>

                            <div className="p-8 space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="bg-red-50 p-5 rounded-2xl border border-red-100">
                                        <div className="flex items-center gap-2 mb-3">
                                            <AlertCircle className="h-5 w-5 text-red-600" />
                                            <h4 className="font-bold text-red-900">Identified Skill Gap</h4>
                                        </div>
                                        <p className="text-red-800 leading-relaxed text-sm">{insight.skillGap}</p>
                                    </div>

                                    <div className="bg-blue-50 p-5 rounded-2xl border border-blue-100">
                                        <div className="flex items-center gap-2 mb-3">
                                            <Brain className="h-5 w-5 text-blue-600" />
                                            <h4 className="font-bold text-blue-900">Emotional State</h4>
                                        </div>
                                        <p className="text-blue-800 leading-relaxed text-sm">{insight.emotionalState}</p>
                                    </div>
                                </div>

                                <div className="bg-green-50 p-6 rounded-2xl border border-green-100">
                                    <div className="flex items-center gap-2 mb-4">
                                        <div className="p-2 bg-green-100 rounded-lg text-green-600">
                                            <TrendingUp className="h-5 w-5" />
                                        </div>
                                        <h4 className="font-bold text-green-900 text-lg">Suggested Improvement</h4>
                                    </div>
                                    <p className="text-green-800 leading-loose">{insight.suggestedImprovement}</p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-center bg-white rounded-2xl shadow-soft border border-slate-100 p-12 relative overflow-hidden group">
                            <div className="absolute inset-0 bg-slate-50/50 pattern-grid-lg opacity-20" />
                            <div className="relative z-10 flex flex-col items-center">
                                <div className="h-24 w-24 bg-slate-100 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                                    <Brain className="h-10 w-10 text-slate-400" />
                                </div>
                                <h3 className="text-xl font-heading font-bold text-slate-900 mb-2">No analysis yet</h3>
                                <p className="text-slate-500 max-w-sm mx-auto">
                                    Log an observation on the left to receive AI-powered parenting insights.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Insights;
