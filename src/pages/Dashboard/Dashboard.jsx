import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AttendanceTrendChart from '../../components/charts/AttendanceTrendChart';
import MonthlyAttendanceChart from '../../components/charts/MonthlyAttendanceChart';
import { Users, UserCheck, UserX, Clock, ShieldAlert, AlertTriangle, ShieldCheck } from 'lucide-react';
import { SecurityService, severityStyles } from '../../services/security.service';

const formatTime = (value) => {
    if (!value) return '—';
    if (value && typeof value === 'object' && 'seconds' in value) {
        return new Date(value.seconds * 1000).toLocaleString();
    }
    return String(value);
};

const Dashboard = () => {
    const [openAlerts, setOpenAlerts] = useState([]);
    const [openCount, setOpenCount] = useState(0);

    useEffect(() => {
        SecurityService.getOpenAlertCount().then(setOpenCount);
        const unsubscribe = SecurityService.subscribeToAlerts((alerts) => {
            const open = alerts.filter(a => a.status === 'open');
            setOpenAlerts(open.slice(0, 5));
            setOpenCount(open.length);
        });
        return () => unsubscribe();
    }, []);

    const stats = [
        { title: "Total Employees", value: "142", icon: <Users size={24} className="text-blue-500" />, bg: "bg-blue-50" },
        { title: "Present Today", value: "128", icon: <UserCheck size={24} className="text-emerald-500" />, bg: "bg-emerald-50" },
        { title: "Absent Today", value: "14", icon: <UserX size={24} className="text-rose-500" />, bg: "bg-rose-50" },
        { title: "Open Security Alerts", value: String(openCount), icon: <ShieldAlert size={24} className="text-amber-500" />, bg: "bg-amber-50" }
    ];

    return (
        <div className="pb-8">
            <h1 className="text-2xl font-bold text-slate-800 mb-6">Dashboard Overview</h1>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
                {stats.map((stat, i) => (
                    <div key={i} className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group cursor-pointer">
                        <div className="flex justify-between items-start mb-4">
                            <div className={`p-3 rounded-2xl ${stat.bg} group-hover:scale-110 transition-transform duration-300`}>
                                {stat.icon}
                            </div>
                        </div>
                        <div className="flex flex-col">
                            <p className="text-2xl sm:text-3xl font-black text-slate-900 mb-1">{stat.value}</p>
                            <h3 className="text-slate-400 font-bold text-[10px] sm:text-xs uppercase tracking-widest">{stat.title}</h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <AttendanceTrendChart />
                <MonthlyAttendanceChart />
            </div>

            {/* Security Alert Panel */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-xl ${openCount > 0 ? 'bg-rose-50' : 'bg-emerald-50'}`}>
                            {openCount > 0
                                ? <AlertTriangle size={20} className="text-rose-500" />
                                : <ShieldCheck size={20} className="text-emerald-500" />}
                        </div>
                        <div>
                            <h2 className="font-bold text-slate-800 text-sm sm:text-base">Security Monitor</h2>
                            <p className="text-xs text-slate-400">
                                {openCount > 0
                                    ? `${openCount} open alert${openCount === 1 ? '' : 's'} requiring attention`
                                    : 'No open alerts. Environment is healthy.'}
                            </p>
                        </div>
                    </div>
                    <Link
                        to="/security"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-colors"
                    >
                        <ShieldAlert size={14} /> View All
                    </Link>
                </div>

                {openAlerts.length === 0 ? (
                    <div className="text-center py-8 text-slate-400 text-sm">
                        No suspicious activity detected. Multi-layer verification is active.
                    </div>
                ) : (
                    <div className="divide-y divide-slate-50">
                        {openAlerts.map(alert => {
                            const severity = alert.severity || 'LOW';
                            return (
                                <div key={alert.id} className="px-5 sm:px-6 py-3 flex items-center gap-3 hover:bg-slate-50/50">
                                    <span className={`shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${severityStyles[severity] || severityStyles.LOW}`}>
                                        {severity}
                                    </span>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-slate-700 truncate">{alert.title}</p>
                                        <p className="text-xs text-slate-400 truncate">
                                            {alert.employeeName || '—'} · {formatTime(alert.createdAt)}
                                        </p>
                                    </div>
                                    <span className="shrink-0 text-[11px] text-slate-400">{alert.type || ''}</span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
