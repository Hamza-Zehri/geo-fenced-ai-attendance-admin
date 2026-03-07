import { collection, getDocs, query, orderBy, where } from 'firebase/firestore';
import { db } from '../config/firebase';

const COLLECTION_NAME = 'attendance_logs';

export const AttendanceService = {
    getAttendanceRecords: async (filters = {}) => {
        try {
            // Base query
            let q = query(collection(db, COLLECTION_NAME), orderBy('date', 'desc'), orderBy('checkInTime', 'desc'));

            // We would normally add where() clauses here based on filters, e.g.:
            // if (filters.date) q = query(q, where('date', '==', filters.date));
            // if (filters.employeeId) q = query(q, where('employeeId', '==', filters.employeeId));

            // Note: Firestore requires composite indexes for multiple where + orderBy queries, 
            // so for this admin panel we'll fetch recent records and filter client-side for simplicity.

            const querySnapshot = await getDocs(q);
            let records = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));

            // Client-side filtering
            if (filters.date) {
                records = records.filter(r => r.date === filters.date);
            }
            if (filters.search) {
                const term = filters.search.toLowerCase();
                records = records.filter(r =>
                    r.employeeName?.toLowerCase().includes(term) ||
                    r.employeeId?.toLowerCase().includes(term) ||
                    r.department?.toLowerCase().includes(term)
                );
            }

            return records;
        } catch (error) {
            console.error("Error fetching attendance logs:", error);
            throw error;
        }
    }
};
