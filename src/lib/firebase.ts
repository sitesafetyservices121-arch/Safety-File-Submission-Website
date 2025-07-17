
// src/lib/firebase.ts
import { initializeApp, getApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: "rak-efile-5da23.firebaseapp.com",
  projectId: "rak-efile-5da23",
  storageBucket: "rak-efile-5da23.appspot.com",
  messagingSenderId: "736146001710",
  appId: "1:736146001710:web:4b1b36340234193563a566" // Example App ID, can be refined if full ID is available
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
