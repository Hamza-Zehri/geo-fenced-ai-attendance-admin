import {
    collection,
    getDocs,
    query,
    orderBy,
    onSnapshot,
    doc,
    updateDoc,
    serverTimestamp,
    deleteField
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { EmployeeService } from './employee.service';

const REQUESTS = 'device_binding_requests';

export const DeviceBindingService = {
    getBindingRequests: async () => {
        try {
            const q = query(collection(db, REQUESTS), orderBy('createdAt', 'desc'));
            const snap = await getDocs(q);
            return snap.docs.map(d => ({ id: d.id, ...d.data() }));
        } catch (error) {
            console.error('DeviceBindingService.getBindingRequests:', error);
            return [];
        }
    },

    subscribeToBindingRequests: (callback) => {
        const q = query(collection(db, REQUESTS), orderBy('createdAt', 'desc'));
        return onSnapshot(
            q,
            (snap) => {
                const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
                callback(list, null);
            },
            (error) => callback([], error)
        );
    },

    subscribeToEmployees: (callback) => {
        const q = query(collection(db, 'employees'));
        return onSnapshot(
            q,
            (snap) => {
                const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
                callback(list, null);
            },
            (error) => callback([], error)
        );
    },

    getBoundEmployees: async () => {
        try {
            return await EmployeeService.getAllEmployees();
        } catch (error) {
            console.error('DeviceBindingService.getBoundEmployees:', error);
            return [];
        }
    },

    approveBindingRequest: async (request) => {
        try {
            if (request.employeeDocId) {
                await updateDoc(doc(db, 'employees', request.employeeDocId), {
                    deviceId: request.deviceId,
                    deviceBoundAt: new Date().toISOString(),
                    deviceInfo: request.deviceInfo || {},
                    deviceInfoUpdatedAt: new Date().toISOString(),
                });
            }
            await updateDoc(doc(db, REQUESTS, request.id), {
                status: 'approved',
                reviewedAt: serverTimestamp(),
            });
            return { success: true };
        } catch (error) {
            console.error('DeviceBindingService.approveBindingRequest:', error);
            return { success: false, error: error.message };
        }
    },

    denyBindingRequest: async (requestId) => {
        try {
            await updateDoc(doc(db, REQUESTS, requestId), {
                status: 'denied',
                reviewedAt: serverTimestamp(),
            });
            return { success: true };
        } catch (error) {
            console.error('DeviceBindingService.denyBindingRequest:', error);
            return { success: false, error: error.message };
        }
    },

    unbindDevice: async (employeeDocId) => {
        try {
            await updateDoc(doc(db, 'employees', employeeDocId), {
                deviceId: deleteField(),
                deviceBoundAt: deleteField(),
                deviceInfo: deleteField(),
                deviceInfoUpdatedAt: deleteField(),
            });
            return { success: true };
        } catch (error) {
            console.error('DeviceBindingService.unbindDevice:', error);
            return { success: false, error: error.message };
        }
    },
};
