
import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { Search, Bell, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DashboardLayout = () => {
    const { user } = useAuth();

    return (
        <div className="bg-slate-50 font-sans antialiased h-screen flex overflow-hidden">
            {/* Sidebar Component handles its own responsive visibility */}
            <Sidebar />

            {/* Main Content */}
            <main className="flex-1 flex flex-col h-full relative lg:ml-64 transition-all duration-300">
                {/* Header */}
                <header className="flex h-16 items-center justify-between px-4 md:px-8 bg-white/80 backdrop-blur-md sticky top-0 z-30 border-b border-slate-200/50 shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="lg:hidden">
                            {/* Mobile menu trigger is inside Sidebar component */}
                        </div>
                        <h1 className="text-2xl font-heading font-bold text-slate-800 tracking-tight hidden md:block">
                            Dashboard
                        </h1>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="relative group hidden sm:block">
                            <input
                                type="text"
                                placeholder="Search..."
                                className="pl-10 pr-4 py-2.5 w-64 rounded-full bg-slate-100 border-none text-sm text-slate-600 focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all shadow-sm group-hover:shadow-md"
                            />
                            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400 group-hover:text-primary-500 transition-colors" />
                        </div>

                        <div className="flex items-center gap-4 border-l border-slate-200 pl-6">
                            <button className="relative p-2 rounded-full hover:bg-slate-100 text-slate-500 hover:text-primary-600 transition-colors">
                                <Bell className="h-5 w-5" />
                                <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-red-500 rounded-full ring-2 ring-white animate-pulse"></span>
                            </button>
                            <button className="p-2 rounded-full hover:bg-slate-100 text-slate-500 hover:text-primary-600 transition-colors">
                                <Settings className="h-5 w-5" />
                            </button>
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 p-[2px] cursor-pointer hover:shadow-glow transition-shadow">
                                    <div className="h-full w-full rounded-full bg-white flex items-center justify-center overflow-hidden">
                                        <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" />
                                    </div>
                                </div>
                                <div className="hidden md:block">
                                    <p className="text-sm font-semibold text-slate-700">{user?.email?.split('@')[0] || 'Parent'}</p>
                                    <p className="text-xs text-slate-400">Manage Account</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Scrollable Page Content */}
                <div className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
                    <div className="max-w-7xl mx-auto animate-fade-in">
                        <Outlet />
                    </div>
                </div>
            </main>
        </div>
    );
};

export default DashboardLayout;
