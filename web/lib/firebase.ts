import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
export const USE_EMULATORS = process.env.NEXT_PUBLIC_USE_EMULATORS === "true";
const config = { apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY, authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "campuskart-ac0fc", storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID, appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID };
export function getFirebaseApp(): FirebaseApp {
  if (!config.apiKey && !USE_EMULATORS) throw new Error("Firebase is not configured. Copy .env.example to .env.local and fill it in.");
  return getApps().length ? getApp() : initializeApp({ ...config, apiKey: config.apiKey ?? "demo-key" });
}
