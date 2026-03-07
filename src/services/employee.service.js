import {
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    query,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, auth } from '../config/firebase';
import {
    createUserWithEmailAndPassword,
    fetchSignInMethodsForEmail,
    deleteUser,
    sendPasswordResetEmail
} from 'firebase/auth';

const COLLECTION_NAME = 'employees';

export const EmployeeService = {
    // Get all employees
    getAllEmployees: async () => {
        try {
            const q = query(collection(db, COLLECTION_NAME));
            const querySnapshot = await getDocs(q);
            return querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
        } catch (error) {
            console.error("Error fetching employees:", error);
            throw error;
        }
    },

    // Add new employee — also creates Firebase Auth account
    addEmployee: async (employeeData, password, imageFile) => {
        let createdUser = null;
        try {
            // 1. Create Firebase Auth account so employee can log into the mobile app
            const userCredential = await createUserWithEmailAndPassword(
                auth,
                employeeData.email,
                password
            );
            createdUser = userCredential.user;

            // 2. Upload profile image if provided
            let imageUrl = '';
            if (imageFile) {
                imageUrl = await EmployeeService.uploadImage(imageFile, employeeData.employee_id);
            }

            // 3. Save employee details in Firestore
            const dataToSave = {
                ...employeeData,
                employee_id: Number(employeeData.employee_id),
                uid: createdUser.uid, // link to Firebase Auth UID
                profileImage: imageUrl,
                status: 'Active',
                createdAt: new Date().toISOString()
            };

            const docRef = await addDoc(collection(db, COLLECTION_NAME), dataToSave);
            return { id: docRef.id, ...dataToSave };
        } catch (error) {
            // If Firestore write fails, clean up the created auth user
            if (createdUser) {
                try { await deleteUser(createdUser); } catch (_) { }
            }
            console.error("Error adding employee:", error);
            throw error;
        }
    },

    // Update employee (no password change here — use Firebase Console for that)
    updateEmployee: async (id, employeeData, newImageFile = null) => {
        try {
            let dataToUpdate = {
                ...employeeData,
                employee_id: Number(employeeData.employee_id)
            };

            // Remove password from update payload (not stored in Firestore)
            delete dataToUpdate.password;

            if (newImageFile) {
                dataToUpdate.profileImage = await EmployeeService.uploadImage(newImageFile, employeeData.employee_id);
            }

            const employeeRef = doc(db, COLLECTION_NAME, id);
            await updateDoc(employeeRef, dataToUpdate);
            return { id, ...dataToUpdate };
        } catch (error) {
            console.error("Error updating employee:", error);
            throw error;
        }
    },

    // Delete employee from Firestore (Auth account must be removed from Firebase Console)
    deleteEmployee: async (id, employee_id, imageUrl) => {
        try {
            await deleteDoc(doc(db, COLLECTION_NAME, id));
            return true;
        } catch (error) {
            console.error("Error deleting employee:", error);
            throw error;
        }
    },

    // Update employee password directly in Firestore document
    updateEmployeePassword: async (docId, newPassword) => {
        try {
            const employeeRef = doc(db, COLLECTION_NAME, docId);
            await updateDoc(employeeRef, {
                passwordOverride: newPassword,
                passwordUpdatedAt: new Date().toISOString()
            });
            return true;
        } catch (error) {
            console.error("Error updating password in Firestore:", error);
            throw error;
        }
    },

    // Toggle freeze/reactivate status
    toggleEmployeeStatus: async (id, currentStatus) => {
        try {
            const newStatus = currentStatus === 'Active' ? 'Frozen' : 'Active';
            const employeeRef = doc(db, COLLECTION_NAME, id);
            await updateDoc(employeeRef, { status: newStatus });
            return newStatus;
        } catch (error) {
            console.error("Error toggling employee status:", error);
            throw error;
        }
    },

    // Helper: Upload Image to Firebase Storage
    uploadImage: async (file, employee_id) => {
        const storageRef = ref(storage, `employee_faces/${employee_id}_${Date.now()}`);
        await uploadBytes(storageRef, file);
        return await getDownloadURL(storageRef);
    },
};
