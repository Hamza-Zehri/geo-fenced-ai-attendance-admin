import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend,
} from 'recharts';

const AttendanceTrendChart = ({ data = [], loading = false }) => {
    const hasData = data.some((day) => day.present > 0 || day.absent > 0);

    return (
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm h-[400px]">
            <h3 className="text-lg font-bold text-slate-800 mb-6">Weekly Attendance Trend</h3>
            <div className="h-[300px] w-full min-h-0">
                {loading ? (
                    <div className="flex h-full items-center justify-center text-sm text-slate-400">
                        Loading attendance data...
                    </div>
                ) : !hasData ? (
                    <div className="flex h-full items-center justify-center text-sm text-slate-400">
                        No attendance records for this week yet.
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                        <LineChart
                            data={data}
                            margin={{ top: 5, right: 30, left: -20, bottom: 5 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} dy={10} />
                            <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                            <Tooltip
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)' }}
                            />
                            <Legend wrapperStyle={{ paddingTop: '12px' }} iconType="circle" />
                            <Line
                                type="monotone"
                                dataKey="present"
                                name="Present"
                                stroke="#6366f1"
                                strokeWidth={3}
                                dot={{ r: 4, strokeWidth: 2 }}
                                activeDot={{ r: 6 }}
                            />
                            <Line
                                type="monotone"
                                dataKey="absent"
                                name="Absent"
                                stroke="#fb7185"
                                strokeWidth={3}
                                dot={{ r: 4, strokeWidth: 2 }}
                                activeDot={{ r: 6 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                )}
            </div>
        </div>
    );
};

export default AttendanceTrendChart;
