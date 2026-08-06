import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';

// Only surface records written within this window. Without this, the very
// first onSnapshot emits every historical document as "added" and the feed
// floods with old activity (the classic false "logins" bug).
const RECENT_WINDOW_SECONDS = 30;

const isRecent = (timestamp) => {
    if (!timestamp || typeof timestamp.toMillis !== 'function') return false;
    return timestamp.toMillis() > Date.now() - RECENT_WINDOW_SECONDS * 1000;
};

export const NotificationService = {
    // Listen for recent attendance activity
    subscribeToAttendance: (onUpdate) => {
        const q = query(
            collection(db, 'attendance_logs'),
            orderBy('timestamp', 'desc'),
            limit(5)
        );

        return onSnapshot(q, (snapshot) => {
            snapshot.docChanges().forEach((change) => {
                if (change.type === 'added') {
                    const data = change.doc.data();
                    // Skip the initial backfill of historical records.
                    if (!isRecent(data.timestamp)) return;
                    onUpdate({
                        id: change.doc.id,
                        type: 'ATTENDANCE',
                        title: 'Attendance Marked',
                        message: `${data.employeeName} marked ${data.checkOutTime ? 'OUT' : 'IN'}`,
                        time: new Date(data.timestamp.toMillis()).toLocaleTimeString(),
                        data: data
                    });
                }
            });
        });
    },

    // Listen for recent login activity
    subscribeToLogins: (onUpdate) => {
        const q = query(
            collection(db, 'login_logs'),
            orderBy('timestamp', 'desc'),
            limit(5)
        );

        return onSnapshot(q, (snapshot) => {
            snapshot.docChanges().forEach((change) => {
                if (change.type === 'added') {
                    const data = change.doc.data();
                    // Skip the initial backfill of historical records.
                    if (!isRecent(data.timestamp)) return;
                    onUpdate({
                        id: change.doc.id,
                        type: 'LOGIN',
                        title: 'Employee Login',
                        message: `${data.email} logged in from ${data.device || 'Mobile'}`,
                        time: new Date(data.timestamp.toMillis()).toLocaleTimeString(),
                        data: data
                    });
                }
            });
        });
    }
};
