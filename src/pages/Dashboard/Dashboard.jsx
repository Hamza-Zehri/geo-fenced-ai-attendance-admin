import AttendanceTrendChart from '../../components/charts/AttendanceTrendChart';
import MonthlyAttendanceChart from '../../components/charts/MonthlyAttendanceChart';
import { Users, UserCheck, UserX, Clock } from 'lucide-react';

const Dashboard = () => {
    const stats = [
        { title: "Total Employees", value: "142", icon: <Users size={24} className="text-blue-500" />, bg: "bg-blue-50" },
        { title: "Present Today", value: "128", icon: <UserCheck size={24} className="text-emerald-500" />, bg: "bg-emerald-50" },
        { title: "Absent Today", value: "14", icon: <UserX size={24} className="text-rose-500" />, bg: "bg-rose-50" },
        { title: "Late Arrivals", value: "8", icon: <Clock size={24} className="text-amber-500" />, bg: "bg-amber-50" }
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
        </div>
    );
};

export default Dashboard;
