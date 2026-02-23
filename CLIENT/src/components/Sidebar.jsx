
import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Sparkles, Brain, Users, LogOut, Baby, Menu } from 'lucide-react';

const Sidebar = () => {
    const { logout } = useAuth();
    const [isMobileOpen, setIsMobileOpen] = React.useState(false);

    const links = [
        { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
        { name: 'Activities', href: '/dashboard/activities', icon: Sparkles },
        { name: 'Insights', href: '/dashboard/insights', icon: Brain },
        { name: 'Child Profile', href: '/dashboard/child-profile', icon: Users },
    ];

    return (
        <>
            {/* Mobile Toggle */}
            <div className="lg:hidden fixed top-4 left-4 z-50">
                <button onClick={() => setIsMobileOpen(!isMobileOpen)} className="p-2 rounded-md bg-white shadow-md text-gray-600 hover:text-primary">
                    <Menu className="h-6 w-6" />
                </button>
            </div>

            {/* Backdrop */}
            {isMobileOpen && (
                <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setIsMobileOpen(false)} />
            )}

            {/* Sidebar */}
            <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-100 shadow-sm transform transition-transform duration-200 lg:translate-x-0 lg:static lg:shadow-none ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex h-20 items-center justify-center border-b border-gray-50">
                    <div className="flex items-center gap-3">
                        <div className="bg-primary-50 p-2 rounded-xl">
                            <Baby className="h-8 w-8 text-primary-500" />
                        </div>
                        <span className="text-xl font-heading font-bold text-slate-800 tracking-tight">ParentPal</span>
                    </div>
                </div>

                <nav className="flex-1 space-y-1 px-4 py-8">
                    {links.map((item) => (
                        <NavLink
                            key={item.name}
                            to={item.href}
                            end={item.href === '/dashboard'}
                            onClick={() => setIsMobileOpen(false)}
                            className={({ isActive }) =>
                                `group flex items-center px-4 py-3.5 text-sm font-medium rounded-xl transition-all duration-200 ${isActive
                                    ? "bg-primary-50 text-primary-600 shadow-sm border border-primary-100"
                                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900 hover:translate-x-1"
                                }`
                            }
                        >
                            <item.icon className="mr-3 h-5 w-5 flex-shrink-0 transition-colors" />
                            {item.name}
                        </NavLink>
                    ))}
                </nav>

                <div className="p-4 border-t border-gray-50">
                    <div className="bg-slate-50 rounded-xl p-4 mb-4">
                        <p className="text-xs font-semibold text-slate-400 uppercase mb-2">My Plan</p>
                        <div className="flex justify-between items-center text-sm font-medium text-slate-700">
                            <span>Premium Family</span>
                            <span className="text-primary-500 text-xs bg-primary-50 px-2 py-0.5 rounded-full">Pro</span>
                        </div>
                    </div>

                    <button
                        onClick={logout}
                        className="flex w-full items-center justify-center px-4 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                    >
                        <LogOut className="mr-2 h-4 w-4" />
                        Sign out
                    </button>
                </div>
            </div>
        </>
    );
};

export default Sidebar;
