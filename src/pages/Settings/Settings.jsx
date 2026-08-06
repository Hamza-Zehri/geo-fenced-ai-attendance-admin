import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Settings as SettingsIcon, ShieldCheck, Palette, Bell, Megaphone, Cpu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { updatePassword } from 'firebase/auth';
import { AnnouncementService } from '../../services/announcement.service';

const Settings = () => {
    const { currentUser } = useAuth();
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [status, setStatus] = useState({ type: '', message: '' });
    const [loading, setLoading] = useState(false);

    // Announcement states
    const [announcement, setAnnouncement] = useState({ title: '', message: '' });
    const [annLoading, setAnnLoading] = useState(false);

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            return setStatus({ type: 'error', message: 'Passwords do not match' });
        }
        if (newPassword.length < 6) {
            return setStatus({ type: 'error', message: 'Password should be at least 6 characters' });
        }

        setLoading(true);
        try {
            await updatePassword(currentUser, newPassword);
            setStatus({ type: 'success', message: 'Password updated successfully' });
            setNewPassword('');
            setConfirmPassword('');
        } catch (err) {
            setStatus({ type: 'error', message: err.message });
        } finally {
            setLoading(false);
        }
    };

    const handleBroadcast = async (e) => {
        e.preventDefault();
        if (!announcement.title || !announcement.message) return;
        setAnnLoading(true);
        try {
            await AnnouncementService.broadcastAnnouncement(announcement.title, announcement.message);
            setStatus({ type: 'success', message: 'Announcement broadcasted successfully!' });
            setAnnouncement({ title: '', message: '' });
        } catch (err) {
            setStatus({ type: 'error', message: err.message });
        } finally {
            setAnnLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto py-8 px-4">
            <div className="mb-8">
                <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3">
                    <SettingsIcon className="text-indigo-600" size={32} />
                    Control Center
                </h1>
                <p className="text-slate-500 mt-2">Manage your administrative credentials and system preferences.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Branding & Profile */}
                <div className="space-y-8">
                    <section className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600">
                                <Palette size={24} />
                            </div>
                            <h2 className="text-xl font-bold text-slate-800">System Branding</h2>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Platform Name</label>
                                <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-700">
                                    Geo-Fenced Ai Attendance System
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Administrator</label>
                                <div className="flex items-center gap-3 p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                                    <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold">
                                        AD
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-sm font-bold text-slate-800">System Admin</span>
                                        <span className="text-xs text-slate-500">{currentUser?.email}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="bg-indigo-600 rounded-3xl p-8 text-white shadow-lg shadow-indigo-200 overflow-hidden relative">
                        <div className="relative z-10">
                            <h3 className="text-xl font-bold mb-2">Cloud Synced</h3>
                            <p className="text-indigo-100 text-sm leading-relaxed">
                                Your administrative changes are automatically propagated to all employee devices in real-time.
                            </p>
                        </div>
                        <ShieldCheck className="absolute -right-4 -bottom-4 text-white/10 w-32 h-32" />
                    </section>
                </div>

                {/* Password Security */}
                <section className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm h-fit">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="p-3 bg-rose-50 rounded-2xl text-rose-600">
                            <ShieldCheck size={24} />
                        </div>
                        <h2 className="text-xl font-bold text-slate-800">Security Credentials</h2>
                    </div>

                    {status.message && (
                        <div className={`p-4 rounded-2xl text-sm font-medium mb-6 ${status.type === 'success' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'
                            }`}>
                            {status.message}
                        </div>
                    )}

                    <form onSubmit={handlePasswordChange} className="space-y-6">
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">New Password</label>
                            <input
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 ring-indigo-500/10 focus:border-indigo-500 transition-all text-slate-800"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Confirm Identity</label>
                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 ring-indigo-500/10 focus:border-indigo-500 transition-all text-slate-800"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black tracking-widest uppercase text-xs transition-all shadow-xl shadow-indigo-200 disabled:opacity-50"
                        >
                            {loading ? 'Updating Security...' : 'Update Password'}
                        </button>
                    </form>
                </section>

                {/* Security Configuration */}
                <section className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600">
                            <Cpu size={24} />
                        </div>
                        <h2 className="text-xl font-bold text-slate-800">Security Configuration</h2>
                    </div>
                    <p className="text-sm text-slate-500 leading-relaxed mb-6">
                        Toggle every anti-fraud layer: device integrity, device binding,
                        geo-fence, fraud-engine thresholds,
                        liveness and face-match sensitivity, and server-side validation.
                    </p>
                    <Link
                        to="/settings/security"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black tracking-widest uppercase text-xs transition-all shadow-xl shadow-indigo-200"
                    >
                        <ShieldCheck size={16} />
                        Manage Security Features
                    </Link>
                </section>

                {/* Broadcast Announcements */}
                <section className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm md:col-span-2">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="p-3 bg-amber-50 rounded-2xl text-amber-600">
                            <Megaphone size={24} />
                        </div>
                        <h2 className="text-xl font-bold text-slate-800">Broadcast Announcements</h2>
                    </div>

                    <form onSubmit={handleBroadcast} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Subject / Title</label>
                                <input
                                    type="text"
                                    value={announcement.title}
                                    onChange={(e) => setAnnouncement({ ...announcement, title: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 ring-amber-500/10 focus:border-amber-500 transition-all text-slate-800 font-bold"
                                    placeholder="e.g., Office Holiday Notice"
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={annLoading}
                                className="hidden md:block w-full py-4 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl font-black tracking-widest uppercase text-xs transition-all shadow-xl shadow-amber-100 disabled:opacity-50"
                            >
                                {annLoading ? 'Broadcasting...' : 'Post Announcement'}
                            </button>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Message Content</label>
                            <textarea
                                value={announcement.message}
                                onChange={(e) => setAnnouncement({ ...announcement, message: e.target.value })}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 ring-amber-500/10 focus:border-amber-500 transition-all text-slate-800 h-32 resize-none"
                                placeholder="Write your announcement here..."
                                required
                            />
                            <button
                                type="submit"
                                disabled={annLoading}
                                className="md:hidden w-full py-4 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl font-black tracking-widest uppercase text-xs transition-all shadow-xl shadow-amber-100 mt-4"
                            >
                                {annLoading ? 'Broadcasting...' : 'Post Announcement'}
                            </button>
                        </div>
                    </form>
                </section>
            </div>
        </div>
    );
};

export default Settings;
