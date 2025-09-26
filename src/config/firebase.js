// Firebase configuration for PetTrack Web App
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

// Firebase config (matching Flutter app)
const firebaseConfig = {
  apiKey: "AIzaSyDfsiyZxCkAEJ2VLP5autGtoKtWdqRlLKU",
  authDomain: "pettrack-3497f.firebaseapp.com",
  projectId: "pettrack-3497f",
  storageBucket: "pettrack-3497f.firebasestorage.app",
  messagingSenderId: "252754882670",
  appId: "1:252754882670:web:c256bdcb962c8c395df67f",
  measurementId: "G-YPHFTHZ2WQ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth
export const auth = getAuth(app);

// Initialize Google Auth Provider
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

// Initialize Firebase Storage
export const storage = getStorage(app);

export default app;
