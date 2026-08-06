import {
    collection,
    getDocs,
    query,
    orderBy,
    where,
    onSnapshot,
    doc,
    updateDoc,
    serverTimestamp
} from 'firebase/firestore';
import { db } from '../config/firebase';

const COLLECTION = 'security_alerts';

export const SecurityService = {
    /**
     * One-shot fetch of all alerts, newest first.
     */
    getAlerts: async () => {
        try {
            const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'));
            const snap = await getDocs(q);
            return snap.docs.map(d => ({ id: d.id, ...d.data() }));
        } catch (error) {
            console.error("SecurityService.getAlerts:", error);
            return [];
        }
    },

    /**
     * Real-time subscription used by the Security dashboard.
     * Returns an unsubscribe function.
     */
    subscribeToAlerts: (callback) => {
        const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'));
        return onSnapshot(
            q,
            (snap) => {
                const alerts = snap.docs.map(d => ({ id: d.id, ...d.data() }));
                callback(alerts, null);
            },
            (error) => callback([], error)
        );
    },

    /**
     * Count of open (unresolved) alerts for dashboard badges.
     */
    getOpenAlertCount: async () => {
        try {
            const q = query(collection(db, COLLECTION), where('status', '==', 'open'));
            const snap = await getDocs(q);
            return snap.size;
        } catch (error) {
            console.error("SecurityService.getOpenAlertCount:", error);
            return 0;
        }
    },

    /**
     * Mark an alert as resolved.
     */
    resolveAlert: async (alertId, adminEmail, note = '') => {
        try {
            await updateDoc(doc(db, COLLECTION, alertId), {
                status: 'resolved',
                resolved: true,
                resolvedBy: adminEmail,
                resolvedAt: serverTimestamp(),
                resolutionNote: note,
            });
            return { success: true };
        } catch (error) {
            console.error("SecurityService.resolveAlert:", error);
            return { success: false, error: error.message };
        }
    }
};

export const severityStyles = {
    CRITICAL: 'bg-rose-100 text-rose-700 border-rose-200',
    HIGH: 'bg-orange-50 text-orange-700 border-orange-200',
    MEDIUM: 'bg-amber-50 text-amber-700 border-amber-200',
    LOW: 'bg-slate-100 text-slate-600 border-slate-200'
};

export const alertTypeLabels = {
    EMULATOR: 'Emulator Detected',
    ROOTED_DEVICE: 'Rooted Device',
    DEVELOPER_MODE: 'Developer Mode',
    MOCK_LOCATION: 'Mock / Fake GPS',
    FAKE_GPS: 'Fake GPS',
    UNAUTHORIZED_DEVICE: 'Unauthorized Device',
    OUTSIDE_GEOFENCE: 'Outside Geo-Fence',
    IMPOSSIBLE_TRAVEL: 'Impossible Travel',
    RAPID_ATTEMPTS: 'Rapid Attempts',
    FACE_MISMATCH: 'Face Mismatch',
    SUSPICIOUS_BEHAVIOR: 'Suspicious Behavior',
    LOGIN_FAILURES: 'Login Failures'
};
