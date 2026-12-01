import {
    collection,
    onSnapshot,
    query,
    where,
} from 'firebase/firestore';
import { db } from '../config/firebase';

const MONTH_OPTION_COUNT = 6;
const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const pad2 = (value) => String(value).padStart(2, '0');

const toDateKey = (value) => {
    if (!value) return '';
    if (typeof value === 'string') return value.slice(0, 10);
    const date = value?.toDate ? value.toDate() : new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
};

const toMonthKey = (date) =>
    `${date.getFullYear()}-${pad2(date.getMonth() + 1)}`;

const formatMonthLabel = (date) =>
    date.toLocaleString('en-US', { month: 'long', year: 'numeric' });

const employeeKey = (record) => {
    const raw = record?.employeeId ?? record?.employee_id;
    return raw === undefined || raw === null ? '' : String(raw).trim();
};

const startOfWeekMonday = (date) => {
    const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const day = start.getDay(); // 0 = Sunday
    start.setDate(start.getDate() + (day === 0 ? -6 : 1 - day));
    return start;
};

const addDays = (date, days) => {
    const next = new Date(date);
    next.setDate(next.getDate() + days);
    return next;
};

const addMonths = (date, months) =>
    new Date(date.getFullYear(), date.getMonth() + months, 1);

const buildWeeklyTrend = (attendance, totalEmployees, today) => {
    const todayKey = toDateKey(today);
    const weekStart = startOfWeekMonday(today);
    const presentByDate = new Map();

    attendance.forEach((record) => {
        const dateKey = toDateKey(record.date);
        if (!dateKey) return;
        const id = employeeKey(record);
        if (!id) return;
        if (!presentByDate.has(dateKey)) presentByDate.set(dateKey, new Set());
        presentByDate.get(dateKey).add(id);
    });

    return WEEKDAY_LABELS.map((name, index) => {
        const dateKey = toDateKey(addDays(weekStart, index));
        const present = presentByDate.get(dateKey)?.size || 0;
        const isFuture = dateKey > todayKey;
        return {
            name,
            date: dateKey,
            present,
            absent: isFuture ? 0 : Math.max(totalEmployees - present, 0),
        };
    });
};

const buildMonthlyOverview = (attendance, totalEmployees, today) => {
    const todayKey = toDateKey(today);
    const options = [];

    for (let index = 0; index < MONTH_OPTION_COUNT; index += 1) {
        const monthDate = addMonths(today, -index);
        options.push({
            key: toMonthKey(monthDate),
            label: formatMonthLabel(monthDate),
        });
    }

    const byMonth = {};

    options.forEach(({ key }) => {
        const [year, month] = key.split('-').map(Number);
        const daysInMonth = new Date(year, month, 0).getDate();
        const presentByWeek = new Map();

        attendance.forEach((record) => {
            const dateKey = toDateKey(record.date);
            if (!dateKey.startsWith(`${key}-`)) return;
            const id = employeeKey(record);
            if (!id) return;
            const day = Number(dateKey.slice(8, 10));
            const weekIndex = Math.floor((day - 1) / 7);
            if (!presentByWeek.has(weekIndex)) presentByWeek.set(weekIndex, new Set());
            presentByWeek.get(weekIndex).add(id);
        });

        const weeks = [];
        for (let startDay = 1; startDay <= daysInMonth; startDay += 7) {
            const endDay = Math.min(startDay + 6, daysInMonth);
            const weekIndex = weeks.length;
            const present = presentByWeek.get(weekIndex)?.size || 0;
            const weekKey = `${key}-${pad2(startDay)}`;
            const isFutureWeek = weekKey > todayKey;
            weeks.push({
                name: `Week ${weekIndex + 1}`,
                range: `${startDay}-${endDay}`,
                present,
                absent: isFutureWeek ? 0 : Math.max(totalEmployees - present, 0),
            });
        }

        byMonth[key] = weeks;
    });

    return { options, byMonth };
};

const buildDashboardData = (employees, attendance, today = new Date()) => {
    const totalEmployees = employees.length;
    const todayKey = toDateKey(today);

    const presentTodayIds = new Set();
    attendance.forEach((record) => {
        if (toDateKey(record.date) !== todayKey) return;
        const id = employeeKey(record);
        if (id) presentTodayIds.add(id);
    });

    const monthly = buildMonthlyOverview(attendance, totalEmployees, today);

    return {
        totalEmployees,
        presentToday: presentTodayIds.size,
        absentToday: Math.max(totalEmployees - presentTodayIds.size, 0),
        weeklyTrend: buildWeeklyTrend(attendance, totalEmployees, today),
        monthlyOptions: monthly.options,
        monthlyByMonth: monthly.byMonth,
        updatedAt: today,
    };
};

const mapSnapshot = (snapshot) =>
    snapshot.docs.map((document) => ({ id: document.id, ...document.data() }));

export const DashboardService = {
    /**
     * Live dashboard data derived from Firestore. Recomputes whenever an
     * employee or an attendance record changes, so the overview updates as
     * employees check in/out from the mobile app.
     */
    subscribeDashboardData: (onData, onError) => {
        const today = new Date();
        const earliestMonth = addMonths(today, -(MONTH_OPTION_COUNT - 1));
        const earliestKey = `${toMonthKey(earliestMonth)}-01`;

        let employees = null;
        let attendance = null;

        const emit = () => {
            if (employees === null || attendance === null) return;
            try {
                onData(buildDashboardData(employees, attendance));
            } catch (error) {
                console.error('DashboardService.build:', error);
                onError?.(error);
            }
        };

        const unsubscribeEmployees = onSnapshot(
            collection(db, 'employees'),
            (snapshot) => {
                employees = mapSnapshot(snapshot);
                emit();
            },
            (error) => {
                console.error('DashboardService employees:', error);
                onError?.(error);
            },
        );

        const attendanceQuery = query(
            collection(db, 'attendance_logs'),
            where('date', '>=', earliestKey),
        );

        const unsubscribeAttendance = onSnapshot(
            attendanceQuery,
            (snapshot) => {
                attendance = mapSnapshot(snapshot);
                emit();
            },
            (error) => {
                console.error('DashboardService attendance:', error);
                onError?.(error);
            },
        );

        return () => {
            unsubscribeEmployees();
            unsubscribeAttendance();
        };
    },
};
