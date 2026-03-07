import { useState, useEffect } from 'react';
import { Bell, Search, UserCircle, X, Info, Menu } from 'lucide-react';
import { NotificationService } from '../../services/notification.service';

const Topbar = ({ onMenuClick }) => {
    const [notifications, setNotifications] = useState([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [unread, setUnread] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const formatTime = (date) => {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
    };

    const formatDate = (date) => {
        return date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    };

    useEffect(() => {
        const handleNewNotif = (newNotif) => {
            setNotifications(prev => [newNotif, ...prev].slice(0, 10));
            setUnread(true);
        };

        const unsubscribeAttendance = NotificationService.subscribeToAttendance(handleNewNotif);
        const unsubscribeLogins = NotificationService.subscribeToLogins(handleNewNotif);

        return () => {
            unsubscribeAttendance();
            unsubscribeLogins();
        };
    }, []);

    const toggleDropdown = () => {
        setShowDropdown(!showDropdown);
        if (!showDropdown) setUnread(false);
    };

    return (
        <header className="h-16 bg-white border-b border-slate-200 shadow-sm flex items-center justify-between px-4 sm:px-6 z-10 sticky top-0">
            <div className="flex items-center gap-3">
                <button
                    onClick={onMenuClick}
                    className="p-2 -ml-2 text-slate-400 hover:text-slate-600 lg:hidden"
                >
                    <Menu size={24} />
                </button>
                <div className="hidden sm:flex items-center gap-2">
                    <span className="text-slate-400 font-medium text-sm">Dashboard /</span>
                    <span className="text-slate-800 font-bold text-sm">Overview</span>
                </div>

                {/* Clock & Date */}
                <div className="hidden md:flex items-center gap-4 ml-8 pl-8 border-l border-slate-100">
                    <div className="flex flex-col items-start">
                        <span className="text-xs font-black text-slate-900 tabular-nums leading-none mb-0.5 uppercase tracking-tighter">
                            {formatTime(currentTime)}
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none">
                            {formatDate(currentTime)}
                        </span>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-4">
                {/* Live Activity Notification Banner */}
                {notifications.length > 0 && notifications[0].id && (
                    <div className="hidden lg:flex items-center gap-3 bg-indigo-50 border border-indigo-100 px-4 py-2 rounded-2xl animate-in slide-in-from-top-4 duration-500">
                        <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></div>
                        <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Live Activity:</span>
                        <span className="text-xs text-indigo-900 font-medium">{notifications[0].message}</span>
                        <span className="text-[10px] text-indigo-400 font-mono">{notifications[0].time}</span>
                    </div>
                )}

                <div className="relative">
                    <button
                        onClick={toggleDropdown}
                        className={`relative p-2 transition-colors rounded-full ${showDropdown ? 'bg-slate-100 text-slate-800' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}
                    >
                        <Bell size={20} />
                        {unread && (
                            <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white"></span>
                        )}
                    </button>

                    {showDropdown && (
                        <div className="absolute right-0 mt-3 w-80 bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-50 animate-in fade-in zoom-in duration-200">
                            <div className="p-5 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                                <h3 className="font-black text-slate-800 text-sm uppercase tracking-wider">Activity Feed</h3>
                                <button onClick={() => setShowDropdown(false)} className="text-slate-400 hover:text-slate-600">
                                    <X size={16} />
                                </button>
                            </div>
                            <div className="max-h-[400px] overflow-y-auto">
                                {notifications.length === 0 ? (
                                    <div className="p-10 text-center">
                                        <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-3 text-slate-300">
                                            <Bell size={24} />
                                        </div>
                                        <p className="text-xs text-slate-400 font-medium tracking-tight">No recent activity found.</p>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-slate-50">
                                        {notifications.map((notif, i) => (
                                            <div key={i} className="p-4 hover:bg-slate-50 transition-colors flex gap-3">
                                                <div className={`shrink-0 w-8 h-8 rounded-xl flex items-center justify-center ${notif.type === 'ATTENDANCE' ? 'bg-emerald-50 text-emerald-600' : 'bg-indigo-50 text-indigo-600'}`}>
                                                    <Info size={16} />
                                                </div>
                                                <div className="flex flex-col gap-0.5">
                                                    <span className="text-xs font-bold text-slate-800 leading-none">{notif.title}</span>
                                                    <span className="text-xs text-slate-500 font-medium tracking-tight">{notif.message}</span>
                                                    <span className="text-[10px] text-slate-400 font-mono mt-1">{notif.time}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                <div className="h-8 w-px bg-slate-200 mx-2"></div>

                <div className="flex items-center gap-2 pr-2">
                    <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black shadow-lg shadow-indigo-100">
                        AD
                    </div>
                    <div className="hidden sm:flex flex-col items-start leading-tight">
                        <span className="text-sm font-black text-slate-900 leading-none mb-0.5">Admin</span>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Super Admin</span>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Topbar;
