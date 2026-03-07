import { collection, query, orderBy, limit, onSnapshot, where, Timestamp } from 'firebase/firestore';
import { db } from '../config/firebase';

export const NotificationService = {
    // Listen for recent attendance activity
    subscribeToAttendance: (onUpdate) => {
        // Only listen for records created in the last 5 minutes to avoid flood on load
        const fiveMinutesAgo = new Timestamp(Timestamp.now().seconds - 300, 0);

        const q = query(
            collection(db, 'attendance_logs'),
            orderBy('timestamp', 'desc'),
            limit(5)
        );

        return onSnapshot(q, (snapshot) => {
            snapshot.docChanges().forEach((change) => {
                if (change.type === 'added') {
                    const data = change.doc.data();
                    // Avoid showing notifications for old records that load initially
                    // if (data.timestamp && data.timestamp.toMillis() > Date.now() - 10000) {
                    onUpdate({
                        id: change.doc.id,
                        type: 'ATTENDANCE',
                        title: 'Attendance Marked',
                        message: `${data.employeeName} marked ${data.checkOutTime ? 'OUT' : 'IN'}`,
                        time: new Date().toLocaleTimeString(),
                        data: data
                    });
                    // }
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
                    onUpdate({
                        id: change.doc.id,
                        type: 'LOGIN',
                        title: 'Employee Login',
                        message: `${data.email} logged in from ${data.device || 'Mobile'}`,
                        time: new Date().toLocaleTimeString(),
                        data: data
                    });
                }
            });
        });
    }
};
