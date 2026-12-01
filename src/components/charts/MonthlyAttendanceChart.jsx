import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend,
} from 'recharts';

const MonthlyAttendanceChart = ({
    data = [],
    months = [],
    selectedMonth = '',
    onMonthChange,
    loading = false,
}) => {
    const hasData = data.some((week) => week.present > 0 || week.absent > 0);

    return (
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm h-[400px]">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-slate-800">Monthly Overview</h3>
                <select
                    value={selectedMonth}
                    onChange={(event) => onMonthChange?.(event.target.value)}
                    disabled={months.length === 0}
                    className="bg-slate-50 border border-slate-200 text-slate-600 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 p-2 outline-none disabled:opacity-60"
                >
                    {months.length === 0 ? (
                        <option value="">No months available</option>
                    ) : (
                        months.map((month) => (
                            <option key={month.key} value={month.key}>
                                {month.label}
                            </option>
                        ))
                    )}
                </select>
            </div>
            <div className="h-[300px] w-full min-h-0">
                {loading ? (
                    <div className="flex h-full items-center justify-center text-sm text-slate-400">
                        Loading attendance data...
                    </div>
                ) : !hasData ? (
                    <div className="flex h-full items-center justify-center text-sm text-slate-400">
                        No attendance records for this month yet.
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                        <BarChart
                            data={data}
                            margin={{ top: 5, right: 10, left: -20, bottom: 5 }}
                            barSize={30}
                        >
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} dy={10} />
                            <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                            <Tooltip
                                cursor={{ fill: '#f8fafc' }}
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            />
                            <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                            <Bar dataKey="present" name="Present" fill="#6366f1" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="absent" name="Absent" fill="#fb7185" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                )}
            </div>
        </div>
    );
};

export default MonthlyAttendanceChart;
