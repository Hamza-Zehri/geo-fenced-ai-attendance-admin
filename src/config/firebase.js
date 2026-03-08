import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
    apiKey: "AIzaSyB9LI5sMWx2AyJM6TnWLj8EXRBvLRGG0jY",
    authDomain: "geo-fenced-attendance-system.firebaseapp.com",
    projectId: "geo-fenced-attendance-system",
    storageBucket: "geo-fenced-attendance-system.firebasestorage.app",
    messagingSenderId: "845153743776",
    appId: "1:845153743776:web:a3167c052a443ab2b5aac5"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
