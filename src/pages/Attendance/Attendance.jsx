import { useState, useEffect } from 'react';
import { Search, Calendar, MapPin, Clock, CheckCircle, Edit2, Save, X, Trash2 } from 'lucide-react';
import { collection, getDocs, query, orderBy, doc, updateDoc, getDoc, deleteDoc } from 'firebase/firestore';
import { ref, deleteObject } from 'firebase/storage';
import { db, storage } from '../../config/firebase';

const Attendance = () => {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [dateFilter, setDateFilter] = useState('');
    const [searchFilter, setSearchFilter] = useState('');
    const [officeTimings, setOfficeTimings] = useState({ checkInTime: '09:00', checkOutTime: '17:00', graceMinutes: 15 });

    // Inline edit state
    const [editingId, setEditingId] = useState(null);
    const [editData, setEditData] = useState({});

    useEffect(() => {
        fetchOfficeTimings();
        fetchRecords();
    }, [dateFilter, searchFilter]);

    const fetchOfficeTimings = async () => {
        try {
            const snap = await getDoc(doc(db, 'settings', 'office_timings'));
            if (snap.exists()) setOfficeTimings(snap.data());
        } catch (_) { }
    };

    const fetchRecords = async () => {
        setLoading(true);
        try {
            const q = query(collection(db, 'attendance_logs'), orderBy('createdAt', 'desc'));
            const snap = await getDocs(q);
            let data = snap.docs.map(d => ({ id: d.id, ...d.data() }));

            // Client-side filter
            if (dateFilter) data = data.filter(r => r.date === dateFilter);
            if (searchFilter) {
                const s = searchFilter.toLowerCase();
                data = data.filter(r =>
                    (r.employeeName || '').toLowerCase().includes(s) ||
                    (r.department || '').toLowerCase().includes(s) ||
                    (r.employeeId || '').toLowerCase().includes(s)
                );
            }

            setRecords(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const isLate = (checkInTime, officeTime, graceMinutes) => {
        if (!checkInTime || !officeTime) return false;
        const [oh, om] = officeTime.split(':').map(Number);
        const [ch, cm, cs] = checkInTime.split(':').map(Number);
        const officeMinutes = oh * 60 + om + Number(graceMinutes);
        const checkInMinutes = ch * 60 + cm;
        return checkInMinutes > officeMinutes;
    };

    // Save admin-adjusted times
    const saveEdit = async (record) => {
        try {
            const ref = doc(db, 'attendance_logs', record.id);
            const updates = { ...editData };

            // Recalculate late status if check-in time was changed
            if (editData.checkInTime) {
                const late = isLate(editData.checkInTime, officeTimings.checkInTime, officeTimings.graceMinutes);
                const [oh, om] = officeTimings.checkInTime.split(':').map(Number);
                const [ch, cm] = editData.checkInTime.split(':').map(Number);
                const lateMin = Math.max(0, (ch * 60 + cm) - (oh * 60 + om));
                updates.isLate = late;
                updates.lateByMinutes = late ? lateMin : 0;
                updates.status = late ? 'Late' : 'Present';
                updates.adminAdjusted = true;
            }

            await updateDoc(ref, updates);
            setRecords(prev => prev.map(r => r.id === record.id ? { ...r, ...updates } : r));
            setEditingId(null);
        } catch (e) {
            console.error(e);
        }
    };

    const handleDelete = async (record) => {
        if (!window.confirm('Are you sure you want to delete this attendance record and its associated selfie? This action cannot be undone.')) return;
        
        try {
            // 1. Delete associated selfies from Storage
            const selfies = [record.checkInSelfie, record.checkOutSelfie, record.selfieUrl];
            for (const url of selfies) {
                if (url && typeof url === 'string' && url.includes('firebasestorage.googleapis.com')) {
                    try {
                        const fileRef = ref(storage, url);
                        await deleteObject(fileRef);
                    } catch (e) {
                        console.warn('Storage deletion failed or file not found:', e);
                    }
                }
            }

            // 2. Delete Firestore document
            await deleteDoc(doc(db, 'attendance_logs', record.id));
            setRecords(prev => prev.filter(r => r.id !== record.id));
        } catch (e) {
            console.error('Error deleting record:', e);
            alert('Failed to delete the record. Please try again.');
        }
    };

    const statusBadge = (record) => {
        const late = record.isLate || isLate(record.checkInTime, officeTimings.checkInTime, officeTimings.graceMinutes);
        const status = record.status || (record.checkInTime ? (late ? 'Late' : 'Present') : 'Absent');

        const classes = {
            'Late': 'bg-orange-50 text-orange-700 border-orange-200',
            'Present': 'bg-emerald-50 text-emerald-700 border-emerald-200',
            'Absent': 'bg-rose-50 text-rose-700 border-rose-200',
        };

        return (
            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${classes[status] || 'bg-slate-50 text-slate-600 border-slate-200'}`}>
                {status}
                {status === 'Late' && record.lateByMinutes > 0 && <span className="text-[10px]">({record.lateByMinutes}m)</span>}
                {record.adminAdjusted && <span title="Admin adjusted" className="text-indigo-400 text-[10px]"> ✎</span>}
            </span>
        );
    };

    return (
        <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <h1 className="text-2xl font-bold text-slate-800">Attendance Records</h1>
                <div className="text-[10px] sm:text-xs text-slate-400 bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl whitespace-nowrap">
                    Office IN: <strong className="text-slate-600">{officeTimings.checkInTime}</strong> &nbsp;|&nbsp;
                    Grace: <strong className="text-orange-600">{officeTimings.graceMinutes}m</strong>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                {/* Filters */}
                <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-wrap gap-3 items-center">
                    <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input
                            type="date"
                            value={dateFilter}
                            onChange={e => setDateFilter(e.target.value)}
                            className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-indigo-500 text-sm text-slate-700"
                        />
                    </div>
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input
                            type="text"
                            placeholder="Search by name, ID, or department..."
                            value={searchFilter}
                            onChange={e => setSearchFilter(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg outline-none focus:border-indigo-500 text-sm text-slate-700"
                        />
                    </div>
                    {(dateFilter || searchFilter) && (
                        <button onClick={() => { setDateFilter(''); setSearchFilter(''); }} className="text-sm text-slate-400 hover:text-slate-600 flex items-center gap-1">
                            <X size={14} /> Clear
                        </button>
                    )}
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-100 text-xs uppercase tracking-wide">
                            <tr>
                                <th className="px-5 py-3">Employee</th>
                                <th className="px-5 py-3">Date</th>
                                <th className="px-5 py-3">Check IN ✎</th>
                                <th className="px-5 py-3">Check OUT ✎</th>
                                <th className="px-5 py-3">Status</th>
                                <th className="px-5 py-3">Location</th>
                                <th className="px-5 py-3">Selfie</th>
                                <th className="px-5 py-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan="8" className="text-center py-12 text-slate-400">Loading records...</td></tr>
                            ) : records.length === 0 ? (
                                <tr><td colSpan="8" className="text-center py-12 text-slate-400">No records found.</td></tr>
                            ) : records.map(record => (
                                <tr key={record.id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="px-5 py-4">
                                        <div className="font-medium text-slate-800">{record.employeeName}</div>
                                        <div className="text-xs text-slate-400">{record.employeeId} · {record.department}</div>
                                    </td>
                                    <td className="px-5 py-4 font-medium">{record.date}</td>

                                    {/* Check-IN column — with inline edit */}
                                    <td className="px-5 py-4">
                                        {editingId === record.id ? (
                                            <input
                                                type="time"
                                                value={editData.checkInTime ?? record.checkInTime ?? ''}
                                                onChange={e => setEditData(d => ({ ...d, checkInTime: e.target.value }))}
                                                className="border border-indigo-300 rounded px-2 py-1 text-sm w-28"
                                            />
                                        ) : (
                                            <span className={`${(record.isLate || isLate(record.checkInTime, officeTimings.checkInTime, officeTimings.graceMinutes)) ? 'text-rose-600' : 'text-emerald-600'} font-medium`}>
                                                {record.checkInTime || '—'}
                                            </span>
                                        )}
                                    </td>

                                    {/* Check-OUT column — with inline edit */}
                                    <td className="px-5 py-4">
                                        {editingId === record.id ? (
                                            <input
                                                type="time"
                                                value={editData.checkOutTime ?? record.checkOutTime ?? ''}
                                                onChange={e => setEditData(d => ({ ...d, checkOutTime: e.target.value }))}
                                                className="border border-indigo-300 rounded px-2 py-1 text-sm w-28"
                                            />
                                        ) : (
                                            <span className={`${!record.checkOutTime ? 'text-blue-600 font-bold' : 'text-slate-500'} font-medium`}>
                                                {record.checkOutTime || 'Pending'}
                                            </span>
                                        )}
                                    </td>

                                    <td className="px-5 py-4">{statusBadge(record)}</td>

                                    <td className="px-5 py-4">
                                        {record.isWithinGeoFence ? (
                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-200">
                                                <MapPin size={10} /> Office
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium bg-rose-50 text-rose-700 rounded-lg border border-rose-200">
                                                <MapPin size={10} /> Outside
                                            </span>
                                        )}
                                    </td>

                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-1.5">
                                            <div
                                                className="w-10 h-10 rounded-lg bg-slate-100 overflow-hidden border border-slate-200"
                                                title="Check-in selfie"
                                            >
                                                {(record.checkInSelfie || record.selfieUrl) ? (
                                                    <img
                                                        src={record.checkInSelfie || record.selfieUrl}
                                                        alt="Check-in selfie"
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-slate-300 text-[10px]">N/A</div>
                                                )}
                                            </div>
                                            {record.checkOutSelfie && (
                                                <div
                                                    className="w-10 h-10 rounded-lg bg-slate-100 overflow-hidden border border-indigo-200 ring-1 ring-indigo-100"
                                                    title="Check-out selfie (face verified)"
                                                >
                                                    <img
                                                        src={record.checkOutSelfie}
                                                        alt="Check-out selfie"
                                                        className="w-full h-full object-cover"
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    </td>

                                    <td className="px-5 py-4">
                                        {editingId === record.id ? (
                                            <div className="flex gap-1">
                                                <button onClick={() => saveEdit(record)} className="p-1.5 text-emerald-500 hover:bg-emerald-50 rounded-lg transition-colors" title="Save">
                                                    <Save size={16} />
                                                </button>
                                                <button onClick={() => setEditingId(null)} className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-lg transition-colors" title="Cancel">
                                                    <X size={16} />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex gap-1">
                                                <button
                                                    onClick={() => { setEditingId(record.id); setEditData({}); }}
                                                    className="p-1.5 text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                                    title="Adjust times"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(record)}
                                                    className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                                    title="Delete record"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Attendance;
