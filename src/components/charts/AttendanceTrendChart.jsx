import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';

const data = [
    { name: 'Mon', present: 130, absent: 12 },
    { name: 'Tue', present: 135, absent: 7 },
    { name: 'Wed', present: 128, absent: 14 },
    { name: 'Thu', present: 132, absent: 10 },
    { name: 'Fri', present: 125, absent: 17 },
    { name: 'Sat', present: 45, absent: 5 },
    { name: 'Sun', present: 0, absent: 0 },
];

const AttendanceTrendChart = () => {
    return (
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm h-[400px]">
            <h3 className="text-lg font-bold text-slate-800 mb-6">Weekly Attendance Trend</h3>
            <div className="h-[300px] w-full min-h-0">
                <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                    <LineChart
                        data={data}
                        margin={{ top: 5, right: 30, left: -20, bottom: 5 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                        <Tooltip
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)' }}
                        />
                        <Line type="monotone" dataKey="present" stroke="#6366f1" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default AttendanceTrendChart;
