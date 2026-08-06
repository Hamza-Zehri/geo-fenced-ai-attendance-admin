import { useState, useEffect, useMemo } from 'react';
import {
    Smartphone,
    ShieldCheck,
    Unlink,
    CheckCircle2,
    XCircle,
    Search,
    RefreshCw,
    AlertTriangle,
    Loader2,
    MapPin,
    Clock
} from 'lucide-react';
import { DeviceBindingService } from '../../services/device-binding.service';

const formatDate = (value) => {
    if (!value) return '—';
    if (value && typeof value === 'object' && 'seconds' in value) {
        return new Date(value.seconds * 1000).toLocaleString();
    }
    return new Date(value).toLocaleString();
};

const DeviceInfoBadges = ({ info }) => {
    if (!info || Object.keys(info).length === 0) {
        return <span className="text-xs text-slate-400">—</span>;
    }
    const items = [];
    if (info.isEmulator) items.push({ label: 'Emulator', cls: 'bg-rose-50 text-rose-600 border-rose-200' });
    if (info.isRooted) items.push({ label: 'Rooted', cls: 'bg-rose-50 text-rose-600 border-rose-200' });
    if (info.isDeveloperModeEnabled) items.push({ label: 'Dev Mode', cls: 'bg-amber-50 text-amber-600 border-amber-200' });
    if (items.length === 0) items.push({ label: 'Clean', cls: 'bg-emerald-50 text-emerald-600 border-emerald-200' });
    return (
        <div className="flex flex-wrap gap-1">
            {items.map(b => (
                <span key={b.label} className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium border ${b.cls}`}>
                    {b.label}
                </span>
            ))}
            {typeof info.riskScore === 'number' && (
                <span className="inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium border bg-slate-50 text-slate-500 border-slate-200">
                    risk {info.riskScore}
                </span>
            )}
        </div>
    );
};

const DeviceBindings = () => {
    const [tab, setTab] = useState('devices');
    const [employees, setEmployees] = useState([]);
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [error, setError] = useState(null);
    const [busyId, setBusyId] = useState(null);

    useEffect(() => {
        let unsubEmployees = null;
        let unsubRequests = null;

        const onError = (err) => { setError(err); setLoading(false); };

        try {
            unsubEmployees = DeviceBindingService.subscribeToEmployees((data, err) => {
                setEmployees(data);
                setError(err);
                setLoading(false);
            });
            unsubRequests = DeviceBindingService.subscribeToBindingRequests((data, err) => {
                setRequests(data);
                if (err) setError(err);
            });
        } catch (err) {
            onError(err);
        }

        return () => {
            if (unsubEmployees) unsubEmployees();
            if (unsubRequests) unsubRequests();
        };
    }, []);

    const boundEmployees = useMemo(() => {
        const term = search.toLowerCase();
        return employees
            .filter(e => e.deviceId)
            .filter(e => {
                if (!term) return true;
                const haystack = `${e.name || ''} ${e.employee_id || ''} ${e.deviceId || ''} ${e.department || ''}`.toLowerCase();
                return haystack.includes(term);
            });
    }, [employees, search]);

    const pendingRequests = useMemo(() => requests.filter(r => r.status === 'pending'), [requests]);

    const handleUnbind = async (emp) => {
        if (!window.confirm(`Unbind the device registered to ${emp.name || emp.employee_id}?\n\nThe employee's next login will register their phone as a new device.`)) return;
        setBusyId(emp.id);
        const result = await DeviceBindingService.unbindDevice(emp.id);
        if (!result.success) alert(result.error || 'Failed to unbind device.');
        setBusyId(null);
    };

    const handleApprove = async (req) => {
        setBusyId(req.id);
        const result = await DeviceBindingService.approveBindingRequest(req);
        if (!result.success) alert(result.error || 'Failed to approve request.');
        setBusyId(null);
    };

    const handleDeny = async (req) => {
        if (!window.confirm(`Deny the binding request from device ${req.deviceId || ''}?`)) return;
        setBusyId(req.id);
        const result = await DeviceBindingService.denyBindingRequest(req.id);
        if (!result.success) alert(result.error || 'Failed to deny request.');
        setBusyId(null);
    };

    return (
        <div className="pb-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                        <Smartphone className="text-indigo-500" size={24} />
                        Device Binding
                    </h1>
                    <p className="text-sm text-slate-400 mt-1">
                        One employee = one trusted device. Review registrations and revoke access here.
                    </p>
                </div>
                <div className="flex gap-2">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border ${pendingRequests.length > 0 ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}>
                        <AlertTriangle size={14} />
                        {pendingRequests.length} pending request{pendingRequests.length === 1 ? '' : 's'}
                    </span>
                    <button
                        onClick={() => setLoading(true)}
                        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                    >
                        <RefreshCw size={16} /> Refresh
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 mb-6 bg-slate-100 p-1 rounded-xl w-fit">
                <button
                    onClick={() => setTab('devices')}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${tab === 'devices' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    Bound Devices ({boundEmployees.length})
                </button>
                <button
                    onClick={() => setTab('requests')}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${tab === 'requests' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    Binding Requests ({pendingRequests.length})
                </button>
            </div>

            {error && (
                <div className="p-4 mb-4 text-sm text-rose-600 bg-rose-50 border border-rose-100 rounded-xl">
                    Sync error: {error.message}
                </div>
            )}

            {tab === 'devices' ? (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                        <div className="relative w-72">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input
                                type="text"
                                placeholder="Search employee or device ID..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-indigo-500 text-sm text-slate-700"
                            />
                        </div>
                        <span className="hidden sm:block text-xs text-slate-400">
                            Employees with a registered device
                        </span>
                    </div>

                    {loading ? (
                        <div className="text-center py-16 text-slate-400">Loading devices...</div>
                    ) : boundEmployees.length === 0 ? (
                        <div className="text-center py-16 text-slate-400">
                            <Smartphone className="mx-auto mb-3 text-slate-300" size={40} />
                            No bound devices yet.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm text-slate-600">
                                <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-100">
                                    <tr>
                                        <th className="px-6 py-4">Employee</th>
                                        <th className="px-6 py-4">Device ID</th>
                                        <th className="px-6 py-4">Bound At</th>
                                        <th className="px-6 py-4">Device Profile</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {boundEmployees.map(emp => (
                                        <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-full bg-slate-200 overflow-hidden shrink-0">
                                                        {emp.profileImage
                                                            ? <img src={emp.profileImage} alt="" className="w-full h-full object-cover" />
                                                            : <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">N/A</div>}
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-slate-800">{emp.name || 'Unknown'}</p>
                                                        <p className="text-xs text-slate-400">ID {emp.employee_id} · {emp.department || 'Unassigned'}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 font-mono text-xs text-slate-500">{emp.deviceId}</td>
                                            <td className="px-6 py-4 text-xs text-slate-500">{formatDate(emp.deviceBoundAt)}</td>
                                            <td className="px-6 py-4"><DeviceInfoBadges info={emp.deviceInfo} /></td>
                                            <td className="px-6 py-4 text-right">
                                                <button
                                                    onClick={() => handleUnbind(emp)}
                                                    disabled={busyId === emp.id}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100 transition-colors disabled:opacity-50"
                                                >
                                                    {busyId === emp.id
                                                        ? <Loader2 size={13} className="animate-spin" />
                                                        : <Unlink size={13} />}
                                                    Unbind
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            ) : (
                <div className="space-y-4">
                    {loading ? (
                        <div className="text-center py-16 text-slate-400">Loading requests...</div>
                    ) : pendingRequests.length === 0 ? (
                        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm text-center py-16 text-slate-400">
                            <ShieldCheck className="mx-auto mb-3 text-emerald-400" size={40} />
                            No pending binding requests. First-time logins bind automatically.
                        </div>
                    ) : (
                        pendingRequests.map(req => (
                            <div key={req.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                                                PENDING
                                            </span>
                                            <span className="text-sm font-semibold text-slate-800">
                                                Employee {req.employeeId || req.employeeDocId || '—'}
                                            </span>
                                            <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                                                <Clock size={12} /> {formatDate(req.createdAt)}
                                            </span>
                                        </div>
                                        <p className="mt-2 font-mono text-xs text-slate-500 bg-slate-50 border border-slate-100 rounded-lg px-3 py-2 break-all">
                                            Device: {req.deviceId || '—'}
                                        </p>
                                        <div className="mt-2"><DeviceInfoBadges info={req.deviceInfo} /></div>
                                    </div>
                                    <div className="flex gap-2 shrink-0">
                                        <button
                                            onClick={() => handleDeny(req)}
                                            disabled={busyId === req.id}
                                            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100 transition-colors disabled:opacity-50"
                                        >
                                            {busyId === req.id ? <Loader2 size={13} className="animate-spin" /> : <XCircle size={14} />}
                                            Deny
                                        </button>
                                        <button
                                            onClick={() => handleApprove(req)}
                                            disabled={busyId === req.id}
                                            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors disabled:opacity-50"
                                        >
                                            {busyId === req.id ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle2 size={14} />}
                                            Approve &amp; Bind
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-start gap-3">
                    <Smartphone size={18} className="text-indigo-500 shrink-0" />
                    <p className="text-xs text-slate-500 leading-relaxed">
                        <span className="font-semibold text-slate-700">First login binds.</span> The first device used by an employee becomes their trusted device automatically.
                    </p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-start gap-3">
                    <Smartphone size={18} className="text-indigo-500 shrink-0" />
                    <p className="text-xs text-slate-500 leading-relaxed">
                        <span className="font-semibold text-slate-700">New device = blocked.</span> Logins from another device raise a CRITICAL alert and are denied until unbound.
                    </p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-start gap-3">
                    <MapPin size={18} className="text-indigo-500 shrink-0" />
                    <p className="text-xs text-slate-500 leading-relaxed">
                        <span className="font-semibold text-slate-700">Unbind to rotate.</span> Revoke a lost/stolen phone here; the employee re-binds on next login.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default DeviceBindings;
