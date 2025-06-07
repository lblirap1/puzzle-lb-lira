import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, FacebookAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore"; // <-- Add this import

// Replace with your Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyAV7Tve8v6R9RBGMU_fRr1iL-mGY74WkVQ",
  authDomain: "lblira-b30ca.firebaseapp.com",
  projectId: "lblira-b30ca",
  storageBucket: "lblira-b30ca.firebasestorage.app",
  messagingSenderId: "603702130401",
  appId: "1:603702130401:web:c59c7b31b741565a39a9a0",
  measurementId: "G-K24TP4T7CC"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
const facebookProvider = new FacebookAuthProvider();
const db = getFirestore(app); // <-- Initialize Firestore

export { auth, googleProvider, facebookProvider, db }; // <-- Export db
