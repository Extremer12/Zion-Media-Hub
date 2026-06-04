import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAvS6gM0JH3dqUv65cHRfYf4YPjneSX4MQ",
  authDomain: "mms-multimedia-hub.firebaseapp.com",
  projectId: "mms-multimedia-hub",
  storageBucket: "mms-multimedia-hub.firebasestorage.app",
  messagingSenderId: "72898629364",
  appId: "1:72898629364:web:f0dead112ae84ff4f258a1"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
export default app;
