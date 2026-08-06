import { useState, useEffect, useMemo } from 'react';
import {
    ShieldAlert,
    ShieldCheck,
    AlertTriangle,
    Search,
    CheckCircle2,
    RefreshCw,
    Smartphone,
    MapPin,
    Clock
} from 'lucide-react';
import { SecurityService, severityStyles, alertTypeLabels } from '../../services/security.service';
import { useAuth } from '../../context/AuthContext';

const formatTime = (value) => {
    if (!value) return '—';
    if (value && typeof value === 'object' && 'seconds' in value) {
        return new Date(value.seconds * 1000).toLocaleString();
    }
    if (value instanceof Date) return value.toLocaleString();
    return String(value);
};

const SecurityAlerts = () => {
    const { currentUser } = useAuth();
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('all');
    const [severityFilter, setSeverityFilter] = useState('all');
    const [search, setSearch] = useState('');
    const [expandedId, setExpandedId] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        const unsubscribe = SecurityService.subscribeToAlerts((data, err) => {
            setAlerts(data);
            setLoading(false);
            setError(err);
        });
        return () => unsubscribe();
    }, []);

    const filtered = useMemo(() => {
        return alerts.filter(a => {
            if (statusFilter !== 'all' && a.status !== statusFilter) return false;
            if (severityFilter !== 'all' && a.severity !== severityFilter) return false;
            if (search) {
                const s = search.toLowerCase();
                const haystack = `${a.title || ''} ${a.description || ''} ${a.employeeName || ''} ${a.employeeId || ''} ${a.type || ''}`.toLowerCase();
                if (!haystack.includes(s)) return false;
            }
            return true;
        });
    }, [alerts, statusFilter, severityFilter, search]);

    const stats = useMemo(() => {
        const open = alerts.filter(a => a.status === 'open');
        const criticalHigh = alerts.filter(a => a.status === 'open' &&
            (a.severity === 'CRITICAL' || a.severity === 'HIGH'));
        return { total: alerts.length, open: open.length, criticalHigh: criticalHigh.length };
    }, [alerts]);

    const handleResolve = async (alert) => {
        const note = window.prompt('Resolution note (optional):', '');
        if (note === null) return;
        await SecurityService.resolveAlert(alert.id, currentUser?.email || 'admin', note || '');
    };

    const statCard = (title, value, icon, iconClass) => (
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm">
            <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-2xl ${iconClass}`}>{icon}</div>
            </div>
            <div className="flex flex-col">
                <p className="text-2xl sm:text-3xl font-black text-slate-900 mb-1">{value}</p>
                <h3 className="text-slate-400 font-bold text-[10px] sm:text-xs uppercase tracking-widest">{title}</h3>
            </div>
        </div>
    );

    return (
        <div className="pb-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                        <ShieldAlert className="text-rose-500" size={24} />
                        Security Alerts
                    </h1>
                    <p className="text-sm text-slate-400 mt-1">
                        Real-time fraud, spoofing, and unauthorized-access monitoring.
                    </p>
                </div>
                <button
                    onClick={() => setLoading(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                >
                    <RefreshCw size={16} /> Refresh
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-8">
                {statCard('Total Alerts', stats.total,
                    <ShieldAlert size={24} className="text-slate-500" />, 'bg-slate-100')}
                {statCard('Open Alerts', stats.open,
                    <AlertTriangle size={24} className="text-amber-500" />, 'bg-amber-50')}
                {statCard('Open · High/Critical', stats.criticalHigh,
                    <ShieldCheck size={24} className="text-rose-500" />, 'bg-rose-50')}
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 mb-4 flex flex-wrap gap-3 items-center">
                <div className="relative flex-1 min-w-[220px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                        type="text"
                        placeholder="Search title, type, employee..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-indigo-500 text-sm text-slate-700"
                    />
                </div>
                <select
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-600 outline-none focus:border-indigo-500"
                >
                    <option value="all">All Status</option>
                    <option value="open">Open</option>
                    <option value="resolved">Resolved</option>
                </select>
                <select
                    value={severityFilter}
                    onChange={e => setSeverityFilter(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-600 outline-none focus:border-indigo-500"
                >
                    <option value="all">All Severity</option>
                    <option value="CRITICAL">CRITICAL</option>
                    <option value="HIGH">HIGH</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="LOW">LOW</option>
                </select>
            </div>

            {/* Alert list */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                {error && (
                    <div className="p-4 text-sm text-rose-600 bg-rose-50 border-b border-rose-100">
                        Real-time sync failed: {error.message}
                    </div>
                )}

                {loading ? (
                    <div className="text-center py-16 text-slate-400">Loading alerts...</div>
                ) : filtered.length === 0 ? (
                    <div className="text-center py-16 text-slate-400">
                        <ShieldCheck className="mx-auto mb-3 text-emerald-400" size={40} />
                        No alerts match the current filters.
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100">
                        {filtered.map(alert => {
                            const isOpen = alert.status === 'open';
                            const severity = alert.severity || 'LOW';
                            return (
                                <div key={alert.id} className={`p-5 hover:bg-slate-50/50 transition-colors ${isOpen ? '' : 'opacity-60'}`}>
                                    <div className="flex items-start gap-4">
                                        <div className={`mt-0.5 p-2 rounded-xl ${severityStyles[severity] || severityStyles.LOW}`}>
                                            {isOpen
                                                ? <AlertTriangle size={18} />
                                                : <CheckCircle2 size={18} className="text-emerald-500" />}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${severityStyles[severity] || severityStyles.LOW}`}>
                                                    {severity}
                                                </span>
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200">
                                                    {alertTypeLabels[alert.type] || alert.type}
                                                </span>
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${isOpen ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}>
                                                    {isOpen ? 'Open' : 'Resolved'}
                                                </span>
                                            </div>
                                            <h3 className="mt-2 font-semibold text-slate-800">{alert.title}</h3>
                                            <p className="mt-0.5 text-sm text-slate-500">{alert.description}</p>

                                            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
                                                <span className="inline-flex items-center gap-1">
                                                    <Clock size={12} /> {formatTime(alert.createdAt)}
                                                </span>
                                                {alert.employeeName && (
                                                    <span>{alert.employeeName} ({alert.employeeId})</span>
                                                )}
                                                <span className="inline-flex items-center gap-1">
                                                    <Smartphone size={12} /> {alert.deviceId || '—'}
                                                </span>
                                                {alert.details?.latitude && (
                                                    <span className="inline-flex items-center gap-1">
                                                        <MapPin size={12} />
                                                        {alert.details.latitude.toFixed?.(4) ?? alert.details.latitude}, {alert.details.longitude?.toFixed?.(4) ?? ''}
                                                    </span>
                                                )}
                                            </div>

                                            {/* Details expander */}
                                            {alert.details && Object.keys(alert.details).length > 0 && (
                                                <>
                                                    <button
                                                        onClick={() => setExpandedId(expandedId === alert.id ? null : alert.id)}
                                                        className="mt-2 text-xs font-medium text-indigo-600 hover:text-indigo-800"
                                                    >
                                                        {expandedId === alert.id ? 'Hide evidence' : 'Show evidence'}
                                                    </button>
                                                    {expandedId === alert.id && (
                                                        <pre className="mt-2 p-3 bg-slate-50 border border-slate-100 rounded-lg text-[11px] text-slate-500 overflow-x-auto">
                                                            {JSON.stringify(alert.details, null, 2)}
                                                        </pre>
                                                    )}
                                                </>
                                            )}

                                            {alert.resolutionNote && (
                                                <div className="mt-2 text-xs text-slate-400">
                                                    Resolved by {alert.resolvedBy}: "{alert.resolutionNote}"
                                                </div>
                                            )}
                                        </div>

                                        {isOpen && (
                                            <button
                                                onClick={() => handleResolve(alert)}
                                                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors"
                                            >
                                                <CheckCircle2 size={14} /> Resolve
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SecurityAlerts;
