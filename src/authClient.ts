import { initializeApp, getApps } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const config = {
  apiKey: String(import.meta.env.VITE_FIREBASE_API_KEY ?? "").trim(),
  authDomain: String(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? "").trim(),
  projectId: String(import.meta.env.VITE_FIREBASE_PROJECT_ID ?? "").trim(),
  storageBucket: String(
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? "",
  ).trim(),
  messagingSenderId: String(
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? "",
  ).trim(),
  appId: String(import.meta.env.VITE_FIREBASE_APP_ID ?? "").trim(),
};

export const authConfigured = Object.values(config).every(Boolean);
export const authConfigError = !authConfigured
  ? "Add the six VITE_FIREBASE_* values from Firebase Project Settings to enable accounts."
  : "";

const app = authConfigured ? (getApps()[0] ?? initializeApp(config)) : null;
export const firebaseAuth = app ? getAuth(app) : null;
export const googleProvider = firebaseAuth ? new GoogleAuthProvider() : null;
