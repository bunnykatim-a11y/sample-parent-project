
import React, { useState, useEffect } from 'react';
import api from '../services/api'; // Use centralized api service
import Card from '../components/ui/Card';
import Loader from '../components/ui/Loader';
import { Plus, X, User, Award, Heart, ShieldAlert, ShieldCheck, Check } from 'lucide-react';

const ChildProfile = () => {
    const [children, setChildren] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        age: 5,
        interests: '',
        strengths: '',
        weaknesses: '',
        allowedTopics: '',
        restrictedTopics: '',
        hiddenGames: []
    });
    const [error, setError] = useState('');

    useEffect(() => {
        fetchChildren();
    }, []);

    const fetchChildren = async () => {
        try {
            const { data } = await api.get('/child');
            setChildren(data);
        } catch (err) {
            console.error("Failed to fetch children", err);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Convert comma-separated strings to arrays
        const payload = {
            ...formData,
            age: Number(formData.age),
            interests: formData.interests.split(',').map(s => s.trim()).filter(Boolean),
            strengths: formData.strengths.split(',').map(s => s.trim()).filter(Boolean),
            weaknesses: formData.weaknesses.split(',').map(s => s.trim()).filter(Boolean),
            allowedTopics: formData.allowedTopics.split(',').map(s => s.trim()).filter(Boolean),
            restrictedTopics: formData.restrictedTopics.split(',').map(s => s.trim()).filter(Boolean),
        };

        try {
            await api.post('/child', payload);
            setShowForm(false);
            setFormData({ name: '', age: 5, interests: '', strengths: '', weaknesses: '', allowedTopics: '', restrictedTopics: '', hiddenGames: [] });
            fetchChildren();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to add child');
        }
    };

    if (loading) return <div className="flex justify-center p-12"><Loader className="h-8 w-8 text-primary-500 animate-spin" /></div>;

    return (
        <div className="space-y-8 animate-fade-in pb-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-heading font-bold text-slate-900 tracking-tight flex items-center gap-2">
                        <User className="h-8 w-8 text-primary-500" /> Child Profiles
                    </h1>
                    <p className="text-slate-500 mt-2">Manage your children's profiles and personalize their AI experience.</p>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className={`px-5 py-2.5 rounded-xl font-bold transition-all shadow-lg flex items-center gap-2 ${showForm
                        ? 'bg-red-50 text-red-600 hover:bg-red-100 shadow-red-500/10'
                        : 'bg-primary-600 text-white hover:bg-primary-700 shadow-primary-500/30 hover:-translate-y-0.5'
                        }`}
                >
                    {showForm ? <><X className="h-4 w-4" /> Cancel</> : <><Plus className="h-4 w-4" /> Add Child</>}
                </button>
            </div>

            {error && (
                <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 flex items-center gap-2 animate-shake">
                    <ShieldAlert className="h-5 w-5" />
                    {error}
                </div>
            )}

            {showForm && (
                <div className="bg-white rounded-2xl shadow-soft border border-slate-100 p-8 animate-in slide-in-from-top-4 fade-in duration-300">
                    <h2 className="text-xl font-heading font-bold text-slate-900 mb-6">Create New Profile</h2>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    required
                                    className="w-full bg-slate-50 rounded-xl border-slate-200 py-3 px-4 focus:ring-2 focus:ring-primary-100 focus:border-primary-500 transition-all"
                                    placeholder="Enter child's name"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Age (5-10)</label>
                                <input
                                    type="number"
                                    name="age"
                                    min="5"
                                    max="10"
                                    value={formData.age}
                                    onChange={handleInputChange}
                                    required
                                    className="w-full bg-slate-50 rounded-xl border-slate-200 py-3 px-4 focus:ring-2 focus:ring-primary-100 focus:border-primary-500 transition-all font-mono"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700">Interests (comma separated)</label>
                            <input
                                type="text"
                                name="interests"
                                value={formData.interests}
                                onChange={handleInputChange}
                                placeholder="Dinosaurs, Space, Drawing, Lego"
                                className="w-full bg-slate-50 rounded-xl border-slate-200 py-3 px-4 focus:ring-2 focus:ring-primary-100 focus:border-primary-500 transition-all"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Strengths</label>
                                <input
                                    type="text"
                                    name="strengths"
                                    value={formData.strengths}
                                    onChange={handleInputChange}
                                    placeholder="Math, Logic, Sharing"
                                    className="w-full bg-slate-50 rounded-xl border-slate-200 py-3 px-4 focus:ring-2 focus:ring-primary-100 focus:border-primary-500 transition-all"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Weaknesses</label>
                                <input
                                    type="text"
                                    name="weaknesses"
                                    value={formData.weaknesses}
                                    onChange={handleInputChange}
                                    placeholder="Focus, Patience"
                                    className="w-full bg-slate-50 rounded-xl border-slate-200 py-3 px-4 focus:ring-2 focus:ring-primary-100 focus:border-primary-500 transition-all"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Allowed Topics</label>
                                <input
                                    type="text"
                                    name="allowedTopics"
                                    value={formData.allowedTopics}
                                    onChange={handleInputChange}
                                    placeholder="Science, History, Art"
                                    className="w-full bg-slate-50 rounded-xl border-slate-200 py-3 px-4 focus:ring-2 focus:ring-primary-100 focus:border-primary-500 transition-all"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Restricted Topics</label>
                                <input
                                    type="text"
                                    name="restrictedTopics"
                                    value={formData.restrictedTopics}
                                    onChange={handleInputChange}
                                    placeholder="Violence, Scary monsters"
                                    className="w-full bg-slate-50 rounded-xl border-slate-200 py-3 px-4 focus:ring-2 focus:ring-primary-100 focus:border-primary-500 transition-all"
                                />
                            </div>
                        </div>

                        <div className="space-y-3 pt-4 border-t border-slate-100">
                            <label className="text-sm font-semibold text-slate-700 block">Allowed Games</label>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                {[
                                    { id: 'painting', label: 'Painting Studio' },
                                    { id: 'math', label: 'Math Challenge' },
                                    { id: 'memory', label: 'Memory Match' },
                                    { id: 'vocab', label: 'Word Wizard' },
                                    { id: 'puzzle', label: 'Logic Puzzles' },
                                    { id: 'science', label: 'Science Explorer' },
                                    { id: 'focus', label: 'Focus Timer' },
                                    { id: 'story', label: 'Story Builder' },
                                    { id: 'word-search', label: 'Word Search' },
                                    { id: 'brain-challenge', label: 'Quick Brain' }
                                ].map(game => (
                                    <label key={game.id} className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition-all">
                                        <input
                                            type="checkbox"
                                            checked={!formData.hiddenGames?.includes(game.id)}
                                            onChange={(e) => {
                                                const hidden = formData.hiddenGames || [];
                                                if (e.target.checked) {
                                                    // Remove from hidden
                                                    setFormData(prev => ({ ...prev, hiddenGames: hidden.filter(id => id !== game.id) }));
                                                } else {
                                                    // Add to hidden
                                                    setFormData(prev => ({ ...prev, hiddenGames: [...hidden, game.id] }));
                                                }
                                            }}
                                            className="h-4 w-4 text-primary-600 rounded focus:ring-primary-500 border-gray-300"
                                        />
                                        <span className="text-sm font-medium text-slate-700">{game.label}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="flex justify-end pt-4">
                            <button
                                type="submit"
                                className="bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 px-8 rounded-xl shadow-lg shadow-primary-500/30 transform active:scale-95 transition-all flex items-center gap-2"
                            >
                                <Check className="h-5 w-5" /> Save Profile
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {children.map(child => (
                    <div key={child._id} className="bg-white rounded-2xl shadow-soft border border-slate-100 overflow-hidden hover:shadow-lg transition-all group relative">
                        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                            <User className="h-32 w-32" />
                        </div>

                        <div className="p-6">
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <h3 className="text-xl font-heading font-bold text-slate-900 group-hover:text-primary-600 transition-colors">{child.name}</h3>
                                    <p className="text-sm text-slate-500 font-medium">{child.age} years old</p>
                                </div>
                                <span className="px-2.5 py-1 text-xs font-bold uppercase tracking-wider bg-green-50 text-green-600 border border-green-100 rounded-lg flex items-center gap-1">
                                    <ShieldCheck className="h-3 w-3" /> Active
                                </span>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <Heart className="h-4 w-4 text-pink-500" />
                                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Interests</span>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {child.interests.slice(0, 3).map((tag, i) => (
                                            <span key={i} className="px-2 py-1 bg-pink-50 text-pink-600 border border-pink-100 rounded-lg text-xs font-semibold">
                                                {tag}
                                            </span>
                                        ))}
                                        {child.interests.length > 3 && (
                                            <span className="px-2 py-1 bg-slate-50 text-slate-500 border border-slate-100 rounded-lg text-xs font-semibold">
                                                +{child.interests.length - 3}
                                            </span>
                                        )}
                                        {child.interests.length === 0 && <span className="text-sm text-slate-400 italic">No interests listed</span>}
                                    </div>
                                </div>

                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <Award className="h-4 w-4 text-yellow-500" />
                                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Strengths</span>
                                    </div>
                                    <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                                        {child.strengths.length > 0 ? child.strengths.join(', ') : <span className="italic text-slate-400">No strengths listed</span>}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex justify-end gap-3">
                            <button className="text-sm font-semibold text-slate-600 hover:text-primary-600 transition-colors">Edit Profile</button>
                            <button className="text-sm font-semibold text-red-500 hover:text-red-700 transition-colors">Delete</button>
                        </div>
                    </div>
                ))}

                {children.length === 0 && !loading && !showForm && (
                    <div className="col-span-full py-16 flex flex-col items-center justify-center text-center bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                        <div className="bg-white p-4 rounded-full shadow-sm mb-4">
                            <User className="h-8 w-8 text-slate-300" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 mb-1">No profiles found</h3>
                        <p className="text-slate-500 mb-6">Add a child profile to get started with AI activities.</p>
                        <button
                            onClick={() => setShowForm(true)}
                            className="px-6 py-2 bg-white border border-slate-300 hover:border-primary-500 hover:text-primary-600 text-slate-700 font-bold rounded-xl transition-all shadow-sm"
                        >
                            Create First Profile
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ChildProfile;
