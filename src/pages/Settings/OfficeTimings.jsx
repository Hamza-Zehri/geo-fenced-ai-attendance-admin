import { useState, useEffect } from 'react';
import { Clock, Save, CheckCircle, AlertCircle } from 'lucide-react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';

const SETTINGS_DOC = { collection: 'settings', doc: 'office_timings' };

const OfficeTimings = () => {
    const [settings, setSettings] = useState({
        checkInTime: '09:00',
        checkOutTime: '17:00',
        graceMinutes: 15,
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', msg }

    useEffect(() => {
        const loadSettings = async () => {
            try {
                const ref = doc(db, SETTINGS_DOC.collection, SETTINGS_DOC.doc);
                const snap = await getDoc(ref);
                if (snap.exists()) setSettings(snap.data());
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        loadSettings();
    }, []);

    const handleSave = async () => {
        setSaving(true);
        setFeedback(null);
        try {
            const ref = doc(db, SETTINGS_DOC.collection, SETTINGS_DOC.doc);
            await setDoc(ref, { ...settings, graceMinutes: Number(settings.graceMinutes) });
            setFeedback({ type: 'success', msg: 'Office timings saved successfully!' });
        } catch (e) {
            setFeedback({ type: 'error', msg: 'Failed to save settings: ' + e.message });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="max-w-xl">
            <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                    <Clock className="text-indigo-600" size={20} />
                </div>
                <div>
                    <h2 className="text-lg font-bold text-slate-800">Office Working Hours</h2>
                    <p className="text-sm text-slate-500">Set the official check-in / check-out times and late grace period.</p>
                </div>
            </div>

            {loading ? (
                <div className="text-slate-400 text-sm py-8 text-center">Loading settings...</div>
            ) : (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-5">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                Office Check-In Time
                            </label>
                            <input
                                type="time"
                                value={settings.checkInTime}
                                onChange={e => setSettings(s => ({ ...s, checkInTime: e.target.value }))}
                                className="w-full px-3 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-sm text-slate-800"
                            />
                            <p className="text-xs text-slate-400 mt-1">Employees must arrive by this time</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                Office Check-Out Time
                            </label>
                            <input
                                type="time"
                                value={settings.checkOutTime}
                                onChange={e => setSettings(s => ({ ...s, checkOutTime: e.target.value }))}
                                className="w-full px-3 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-sm text-slate-800"
                            />
                            <p className="text-xs text-slate-400 mt-1">Standard end of working day</p>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                            Late Grace Period (minutes)
                        </label>
                        <div className="flex items-center gap-3">
                            <input
                                type="number"
                                min={0}
                                max={120}
                                value={settings.graceMinutes}
                                onChange={e => setSettings(s => ({ ...s, graceMinutes: e.target.value }))}
                                className="w-36 px-3 py-2.5 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-sm text-slate-800"
                            />
                            <span className="text-sm text-slate-500">
                                Employees arriving within <strong>{settings.graceMinutes} min</strong> after check-in time won't be marked Late.
                            </span>
                        </div>
                    </div>

                    {/* Example Preview */}
                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                        <p className="text-xs font-medium text-slate-500 mb-2 uppercase tracking-wider">Example</p>
                        <p className="text-sm text-slate-600">
                            Check-In time: <strong className="text-slate-800">{settings.checkInTime}</strong> &nbsp;•&nbsp;
                            Grace: <strong className="text-orange-600">{settings.graceMinutes} min</strong>
                        </p>
                        <p className="text-sm text-slate-500 mt-1">
                            →  Arriving at or before <strong className="text-emerald-600">
                                {(() => {
                                    const [h, m] = settings.checkInTime.split(':').map(Number);
                                    const grace = Number(settings.graceMinutes);
                                    const d = new Date(0, 0, 0, h, m + grace);
                                    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
                                })()}
                            </strong> = On Time
                        </p>
                        <p className="text-sm text-slate-500">
                            →  Arriving after that = <strong className="text-red-500">Late</strong>
                        </p>
                    </div>

                    {feedback && (
                        <div className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm ${feedback.type === 'success'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}>
                            {feedback.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                            {feedback.msg}
                        </div>
                    )}

                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors"
                    >
                        <Save size={16} />
                        {saving ? 'Saving...' : 'Save Settings'}
                    </button>
                </div>
            )}
        </div>
    );
};

export default OfficeTimings;
