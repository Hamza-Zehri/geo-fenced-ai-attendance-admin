import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    ShieldCheck,
    Save,
    Cpu,
    Smartphone,
    MapPin,
    Gauge,
    ScanFace,
    Server,
    Loader2,
    RefreshCw
} from 'lucide-react';
import { SecurityPolicyService, DEFAULT_POLICY } from '../../services/security-policy.service';

const Toggle = ({ checked, onChange, label, description, disabled }) => (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-slate-50 last:border-0">
        <div>
            <p className="text-sm font-medium text-slate-800">{label}</p>
            <p className="text-xs text-slate-400 mt-0.5">{description}</p>
        </div>
        <button
            type="button"
            onClick={() => onChange(!checked)}
            disabled={disabled}
            className={`w-11 h-6 rounded-full transition-colors relative shrink-0 disabled:opacity-40 ${checked ? 'bg-indigo-600' : 'bg-slate-300'}`}
            aria-pressed={checked}
        >
            <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
        </button>
    </div>
);

const NumberField = ({ label, value, onChange, min = 0, max, step = 1, suffix = '', hint }) => (
    <div>
        <label className="block text-xs font-medium text-slate-500 mb-1">{label}</label>
        <div className="relative">
            <input
                type="number"
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={e => onChange(e.target.value)}
                className="w-full px-3 py-2 pr-14 border border-slate-200 rounded-lg outline-none focus:border-indigo-500 text-sm text-slate-700"
            />
            {suffix && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">{suffix}</span>
            )}
        </div>
        {hint && <p className="text-[11px] text-slate-400 mt-1">{hint}</p>}
    </div>
);

const SectionCard = ({ icon, title, subtitle, children }) => (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">{icon}</div>
            <div>
                <h3 className="font-semibold text-slate-800">{title}</h3>
                <p className="text-xs text-slate-400">{subtitle}</p>
            </div>
        </div>
        {children}
    </div>
);

const SecurityConfig = () => {
    const [form, setForm] = useState(DEFAULT_POLICY);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    const set = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

    useEffect(() => {
        fetchPolicy();
    }, []);

    const fetchPolicy = async () => {
        setLoading(true);
        try {
            const data = await SecurityPolicyService.getPolicy();
            setForm({ ...DEFAULT_POLICY, ...data });
        } catch (err) {
            console.error(err);
            setMessage({ type: 'error', text: 'Failed to load security policy.' });
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        setMessage({ type: '', text: '' });
        try {
            const result = await SecurityPolicyService.savePolicy(form);
            if (result.success) {
                setMessage({ type: 'success', text: 'Security policy saved. Mobile app picks it up on the next check-in.' });
                setTimeout(() => setMessage({ type: '', text: '' }), 4000);
            } else {
                setMessage({ type: 'error', text: result.error || 'Failed to save.' });
            }
        } catch (err) {
            console.error(err);
            setMessage({ type: 'error', text: 'Failed to save security policy.' });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center gap-2 text-slate-400 py-20 justify-center">
                <Loader2 className="animate-spin" size={20} /> Loading security configuration...
            </div>
        );
    }

    return (
        <div className="pb-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                        <ShieldCheck className="text-indigo-500" size={24} />
                        Security Configuration
                    </h1>
                    <p className="text-sm text-slate-400 mt-1">
                        Toggle and tune every anti-fraud layer. Settings are stored in
                        <code className="mx-1 px-1.5 py-0.5 bg-slate-100 rounded text-xs">settings/security_policy</code>
                        and applied by the mobile app on the next attendance check.
                    </p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={fetchPolicy}
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                    >
                        <RefreshCw size={16} /> Reload
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-all shadow-lg shadow-indigo-100 active:scale-95 disabled:opacity-70"
                    >
                        {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                        {saving ? 'Saving...' : 'Save Policy'}
                    </button>
                </div>
            </div>

            {message.text && (
                <div className={`p-4 rounded-lg mb-6 ${message.type === 'success'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border border-rose-200'}`}>
                    {message.text}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                <SectionCard
                    icon={<Cpu size={20} />}
                    title="Device Integrity"
                    subtitle="Emulator, root and developer-mode detection"
                >
                    <Toggle
                        checked={form.blockEmulators}
                        onChange={v => set('blockEmulators', v)}
                        label="Block emulators"
                        description="Reject check-ins from emulated devices (common fake-attendance route)."
                    />
                    <Toggle
                        checked={form.blockRootedDevices}
                        onChange={v => set('blockRootedDevices', v)}
                        label="Block rooted devices"
                        description="Reject check-ins from devices with root privileges."
                    />
                    <Toggle
                        checked={form.blockDeveloperMode}
                        onChange={v => set('blockDeveloperMode', v)}
                        label="Block developer mode"
                        description="When off, developer mode only adds a warning to the record."
                    />
                </SectionCard>

                <SectionCard
                    icon={<Smartphone size={20} />}
                    title="Device Binding"
                    subtitle="One employee = one trusted device"
                >
                    <Toggle
                        checked={form.deviceBindingRequired}
                        onChange={v => set('deviceBindingRequired', v)}
                        label="Require device binding"
                        description="Block logins from devices that are not bound to the employee account."
                    />
                    <Toggle
                        checked={form.blockSharedDevices}
                        onChange={v => set('blockSharedDevices', v)}
                        label="Block shared devices"
                        description="Reject a login when the phone is already bound to another employee. One device = one employee."
                    />
                    <p className="text-xs text-slate-400 mt-3">
                        Manage bound devices and pending requests on the{' '}
                        <Link to="/device-bindings" className="text-indigo-600 font-medium hover:underline">
                            Device Binding
                        </Link>{' '}
                        page.
                    </p>
                </SectionCard>

                <SectionCard
                    icon={<MapPin size={20} />}
                    title="Geo-Fence & Location"
                    subtitle="Location verification layers"
                >
                    <Toggle
                        checked={form.requireGeoFence}
                        onChange={v => set('requireGeoFence', v)}
                        label="Require geo-fence"
                        description="Only allow check-ins inside the configured office radius."
                    />
                    <div className="flex items-center justify-between py-3">
                        <div>
                            <p className="text-sm font-medium text-slate-800">Office center</p>
                            <p className="text-xs text-slate-400 mt-0.5">
                                {form.geofence?.latitude && form.geofence?.longitude
                                    ? `${Number(form.geofence.latitude).toFixed(5)}, ${Number(form.geofence.longitude).toFixed(5)} · ${form.geofence.radius || 0}m`
                                    : 'Not configured yet'}
                            </p>
                        </div>
                        <Link
                            to="/geo-fence"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-colors"
                        >
                            <MapPin size={13} /> Configure
                        </Link>
                    </div>
                </SectionCard>

                <SectionCard
                    icon={<Gauge size={20} />}
                    title="Fraud Engine"
                    subtitle="Heuristics that detect abuse before it happens"
                >
                    <div className="grid grid-cols-3 gap-4">
                        <NumberField
                            label="Attempt window (min)"
                            value={form.rapidAttemptWindowMinutes}
                            onChange={v => set('rapidAttemptWindowMinutes', v)}
                            min={1}
                            step={1}
                            suffix="min"
                            hint="Look-back window"
                        />
                        <NumberField
                            label="Max attempts"
                            value={form.rapidAttemptMaxAttempts}
                            onChange={v => set('rapidAttemptMaxAttempts', v)}
                            min={2}
                            step={1}
                            hint="Allowed in window"
                        />
                        <NumberField
                            label="Max speed"
                            value={form.maxPlausibleSpeedKmh}
                            onChange={v => set('maxPlausibleSpeedKmh', v)}
                            min={10}
                            step={5}
                            suffix="km/h"
                            hint="Impossible-travel"
                        />
                    </div>
                    <p className="text-xs text-slate-400 mt-3">
                        Beyond the speed threshold between consecutive check-ins, the attempt is flagged as impossible travel.
                    </p>
                </SectionCard>

                <SectionCard
                    icon={<ScanFace size={20} />}
                    title="Liveness & Face Match"
                    subtitle="Anti-spoof thresholds for the selfie challenge"
                >
                    <div className="grid grid-cols-2 gap-4">
                        <NumberField
                            label="Face match threshold"
                            value={form.faceMatchThreshold}
                            onChange={v => set('faceMatchThreshold', v)}
                            min={0.1}
                            max={0.99}
                            step={0.01}
                            hint="Cosine similarity (higher = stricter)"
                        />
                        <NumberField
                            label="Smile threshold"
                            value={form.smileThreshold}
                            onChange={v => set('smileThreshold', v)}
                            min={0.1}
                            max={0.99}
                            step={0.05}
                            hint="ML Kit smile probability"
                        />
                        <NumberField
                            label="Eye-closed threshold"
                            value={form.eyeClosedThreshold}
                            onChange={v => set('eyeClosedThreshold', v)}
                            min={0.01}
                            max={0.6}
                            step={0.05}
                            hint="Blink detection"
                        />
                        <NumberField
                            label="Head-turn threshold"
                            value={form.headTurnThreshold}
                            onChange={v => set('headTurnThreshold', v)}
                            min={5}
                            max={45}
                            step={1}
                            suffix="°"
                            hint="Yaw angle for left/right"
                        />
                    </div>
                </SectionCard>

                <SectionCard
                    icon={<Server size={20} />}
                    title="Server Validation"
                    subtitle="Optional Cloud Function re-verification"
                >
                    <Toggle
                        checked={form.serverValidation}
                        onChange={v => set('serverValidation', v)}
                        label="Enable server-side validation"
                        description="Sign every attempt and re-check evidence (geo, device, hash) on the backend."
                    />
                    <div className="mt-3">
                        <label className="block text-xs font-medium text-slate-500 mb-1">Cloud Function URL</label>
                        <input
                            type="url"
                            value={form.serverValidationUrl}
                            onChange={e => set('serverValidationUrl', e.target.value)}
                            placeholder="https://us-central1-<project>.cloudfunctions.net/verifyAttendance"
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-indigo-500 text-sm text-slate-700 disabled:opacity-40"
                            disabled={!form.serverValidation}
                        />
                        <p className="text-[11px] text-slate-400 mt-1">
                            Only used when the toggle is on. Deploy via <code className="text-xs">firebase deploy --only functions</code>.
                        </p>
                    </div>
                </SectionCard>

            </div>
        </div>
    );
};

export default SecurityConfig;
