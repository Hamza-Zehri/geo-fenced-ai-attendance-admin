import { collection, addDoc, serverTimestamp, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';

const COLLECTION_NAME = 'announcements';

export const AnnouncementService = {
    // Broadcast a new announcement to all employees
    broadcastAnnouncement: async (title, message) => {
        try {
            const announcement = {
                title,
                message,
                timestamp: serverTimestamp(),
                active: true
            };
            const docRef = await addDoc(collection(db, COLLECTION_NAME), announcement);
            return { id: docRef.id, ...announcement };
        } catch (error) {
            console.error("Error broadcasting announcement:", error);
            throw error;
        }
    },

    // Optional: Fetch recent announcements for admin view
    getRecentAnnouncements: async () => {
        try {
            const q = query(collection(db, COLLECTION_NAME), orderBy('timestamp', 'desc'), limit(10));
            const snap = await getDocs(q);
            return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        } catch (error) {
            console.error("Error fetching announcements:", error);
            throw error;
        }
    }
};
