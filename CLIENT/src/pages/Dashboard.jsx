
import React, { useState, useEffect } from 'react';
import {
    Users, Clock, Trophy, Star, Gamepad2, Activity,
    TrendingUp, Calendar, ArrowRight, Sparkles
} from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { Link } from 'react-router-dom';
import { useActivity } from '../context/ActivityContext';
import Card from '../components/ui/Card';

const Dashboard = () => {
    const { activities, getWeeklyStats } = useActivity();
    const [stats, setStats] = useState({
        totalActivities: 0,
        activeChildren: 0,
        totalXP: 0,
        weeklyProgress: 0,
        mostPlayed: 'None',
        avgDuration: 0,
        chartData: []
    });

    useEffect(() => {
        if (!activities || !Array.isArray(activities)) return;

        // Calculate core stats
        const total = activities.length;
        const uniqueChildren = new Set(activities.map(a => a.childId).filter(Boolean)).size;
        const xp = activities.reduce((sum, a) => sum + (Number(a.xpEarned) || 0), 0);

        // Calculate weekly stats
        const weekly = getWeeklyStats();

        // Calculate average duration (in minutes)
        const totalDuration = activities.reduce((sum, a) => sum + (a.duration || 0), 0);
        const avg = total > 0 ? Math.round((totalDuration / total) / 60) : 0;

        // Find most played game
        const gameCounts = {};
        activities.forEach(a => {
            const name = a.gameName || 'Unknown';
            gameCounts[name] = (gameCounts[name] || 0) + 1;
        });
        let mostPlayed = 'None';
        let maxCount = 0;
        Object.entries(gameCounts).forEach(([name, count]) => {
            if (count > maxCount) {
                maxCount = count;
                mostPlayed = name;
            }
        });

        // Prepare chart data (Last 7 days)
        const last7Days = [...Array(7)].map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (6 - i));
            return d.toISOString().split('T')[0];
        });

        const chartData = last7Days.map(date => {
            const dayActivities = activities.filter(a => a.createdAt && a.createdAt.startsWith(date));
            return {
                name: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
                activities: dayActivities.length,
                xp: dayActivities.reduce((sum, a) => sum + (a.xpEarned || 0), 0) / 10 // Scale down XP for chart visibility
            };
        });

        setStats({
            totalActivities: total,
            activeChildren: uniqueChildren,
            totalXP: xp,
            weeklyProgress: weekly.progress,
            mostPlayed,
            avgDuration: avg,
            chartData
        });

    }, [activities, getWeeklyStats]);

    const StatCard = ({ title, value, icon: Icon, color, trend }) => (
        <Card className="border-l-4" style={{ borderLeftColor: color }}>
            <div className="flex items-start justify-between">
                <div>
                    <h3 className="text-slate-500 font-medium text-sm mb-1">{title}</h3>
                    <p className="text-3xl font-heading font-bold text-slate-800">{value}</p>
                    {trend !== undefined && (
                        <div className={`flex items-center gap-1 mt-2 text-xs font-bold ${trend >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                            <TrendingUp className={`h-3 w-3 ${trend < 0 ? 'rotate-180' : ''}`} />
                            <span>{Math.abs(trend)}% vs last week</span>
                        </div>
                    )}
                </div>
                <div className={`p-3 rounded-xl bg-opacity-10`} style={{ backgroundColor: color + '20' }}>
                    <Icon className="h-6 w-6" style={{ color }} />
                </div>
            </div>
        </Card>
    );

    return (
        <div className="space-y-8 animate-fade-in pb-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-heading font-bold text-slate-900">Dashboard Overview</h1>
                    <p className="text-slate-500">Welcome back! Here's what's happening with your children's learning.</p>
                </div>
                <div className="flex gap-3">
                    <Link to="/activities" className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-colors shadow-sm flex items-center gap-2">
                        <Activity className="h-5 w-5" /> View Activity Log
                    </Link>
                    <Link to="/insights" className="px-5 py-2.5 bg-primary-600 text-white font-bold rounded-xl hover:bg-primary-700 transition-colors shadow-lg shadow-primary-500/30 flex items-center gap-2">
                        <Sparkles className="h-5 w-5" /> AI Insights
                    </Link>
                </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Activities"
                    value={stats.totalActivities}
                    icon={Activity}
                    color="#6366f1"
                    trend={stats.weeklyProgress}
                />
                <StatCard
                    title="Active Children"
                    value={stats.activeChildren}
                    icon={Users}
                    color="#ec4899"
                />
                <StatCard
                    title="Total XP Earned"
                    value={stats.totalXP}
                    icon={Trophy}
                    color="#eab308"
                />
                <StatCard
                    title="Avg Session (min)"
                    value={stats.avgDuration}
                    icon={Clock}
                    color="#10b981"
                />
            </div>

            {/* Main Content Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Activity Trends Chart */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="bg-white rounded-2xl shadow-soft border border-slate-100 p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-heading font-bold text-slate-900 flex items-center gap-2">
                                <TrendingUp className="h-5 w-5 text-slate-400" /> Activity Trends
                            </h2>
                            <span className="text-sm font-medium text-slate-400 bg-slate-50 px-3 py-1 rounded-full">Last 7 Days</span>
                        </div>
                        <div className="h-80 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={stats.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                                    <Tooltip
                                        cursor={{ fill: '#f8fafc' }}
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Bar dataKey="activities" name="Activities" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={32} />
                                    <Bar dataKey="xp" name="XP (x10)" fill="#eab308" radius={[4, 4, 0, 0]} barSize={32} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Quick Game Stats */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg shadow-violet-500/20">
                            <div className="flex items-start justify-between mb-4">
                                <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                                    <Gamepad2 className="h-6 w-6 text-white" />
                                </div>
                                <span className="text-xs font-bold uppercase tracking-wider bg-white/20 px-2 py-1 rounded-lg">Top Game</span>
                            </div>
                            <h3 className="text-2xl font-heading font-bold mb-1">{stats.mostPlayed}</h3>
                            <p className="text-violet-100 text-sm">Most popular activity this week</p>
                        </div>

                        <div className="bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl p-6 text-white shadow-lg shadow-amber-500/20">
                            <div className="flex items-start justify-between mb-4">
                                <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                                    <Star className="h-6 w-6 text-white" />
                                </div>
                                <span className="text-xs font-bold uppercase tracking-wider bg-white/20 px-2 py-1 rounded-lg">Learning Focus</span>
                            </div>
                            <h3 className="text-2xl font-heading font-bold mb-1">Consistency</h3>
                            <p className="text-amber-100 text-sm">Great daily streak!</p>
                        </div>
                    </div>
                </div>

                {/* Recent Feed */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-2xl shadow-soft border border-slate-100 h-full flex flex-col">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                            <h2 className="text-xl font-heading font-bold text-slate-900 flex items-center gap-2">
                                <Clock className="h-5 w-5 text-slate-400" /> Recent Activity
                            </h2>
                            <Link to="/activities" className="text-primary-600 hover:text-primary-700 text-sm font-bold">View All</Link>
                        </div>
                        <div className="p-0 flex-1 overflow-y-auto max-h-[600px]">
                            {activities && activities.length > 0 ? (
                                <div className="divide-y divide-slate-100">
                                    {activities.slice(0, 8).map((activity, index) => (
                                        <div key={index} className="p-5 hover:bg-slate-50 transition-colors group">
                                            <div className="flex items-start gap-4">
                                                <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-lg shrink-0 ${activity.category === 'Talent' ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'
                                                    }`}>
                                                    {activity.gameName ? activity.gameName[0] : 'A'}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center justify-between mb-1">
                                                        <h4 className="font-bold text-slate-900 truncate">{activity.gameName || 'Activity'}</h4>
                                                        <span className="text-xs font-medium text-slate-400 whitespace-nowrap">
                                                            {new Date(activity.createdAt || activity.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </span>
                                                    </div>
                                                    <p className="text-sm text-slate-500 mb-2 truncate">
                                                        Completed by <span className="font-semibold text-slate-700">{activity.childName || 'Child'}</span>
                                                    </p>
                                                    <div className="flex items-center gap-3">
                                                        {activity.xpEarned > 0 && (
                                                            <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100">
                                                                <Trophy className="h-3 w-3" /> +{activity.xpEarned} XP
                                                            </span>
                                                        )}
                                                        <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                                                            {activity.category || 'Education'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-10 text-center flex flex-col items-center justify-center text-slate-400 h-full">
                                    <div className="bg-slate-50 p-4 rounded-full mb-4">
                                        <Activity className="h-8 w-8 text-slate-300" />
                                    </div>
                                    <p className="font-medium">No recent activities</p>
                                    <p className="text-sm mt-1">When children play games, they'll appear here.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
