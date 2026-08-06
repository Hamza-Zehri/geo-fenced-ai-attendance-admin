import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    MapPin,
    Clock,
    FileBarChart,
    Settings,
    AlarmClock,
    ShieldAlert,
    Smartphone,
    LogOut,
    X
} from 'lucide-react';

import { AuthService } from '../../services/auth.service';

const Sidebar = ({ isOpen, onClose }) => {
    const handleLogout = async () => {
        if (window.confirm("Are you sure you want to logout?")) {
            await AuthService.logout();
        }
    };

    const navItems = [
        { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
        { name: 'Employees', path: '/employees', icon: <Users size={20} /> },
        { name: 'Geo-Fence', path: '/geo-fence', icon: <MapPin size={20} /> },
        { name: 'Attendance', path: '/attendance', icon: <Clock size={20} /> },
        { name: 'Reports', path: '/reports', icon: <FileBarChart size={20} /> },
        { name: 'Security', path: '/security', icon: <ShieldAlert size={20} /> },
        { name: 'Device Binding', path: '/device-bindings', icon: <Smartphone size={20} /> },
        { name: 'Office Timings', path: '/office-timings', icon: <AlarmClock size={20} /> },
        { name: 'Settings', path: '/settings', icon: <Settings size={20} /> },
    ];

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden"
                    onClick={onClose}
                />
            )}

            <aside className={`
                fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white flex flex-col h-full shadow-xl transition-transform duration-300 transform
                ${isOpen ? 'translate-x-0' : '-translate-x-full'}
                lg:translate-x-0 lg:static lg:h-full
            `}>
                <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800">
                    <div className="flex flex-col">
                        <span className="font-black text-xl tracking-tighter text-indigo-400 leading-none">Geo-Fenced Ai</span>
                        <span className="font-medium text-[10px] tracking-[0.2em] text-slate-500 uppercase">Attendance System</span>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-1 text-slate-500 hover:text-white lg:hidden"
                    >
                        <X size={20} />
                    </button>
                </div>

                <nav className="flex-1 overflow-y-auto py-6 px-3 flex flex-col gap-1">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={() => { if (window.innerWidth < 1024) onClose(); }}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive
                                    ? 'bg-indigo-600/10 text-indigo-400 font-medium'
                                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                                }`
                            }
                        >
                            {item.icon}
                            <span>{item.name}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="p-4 border-t border-slate-800">
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-4 py-3 w-full text-slate-400 hover:text-rose-400 hover:bg-rose-400/10 rounded-xl transition-colors"
                    >
                        <LogOut size={20} />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
