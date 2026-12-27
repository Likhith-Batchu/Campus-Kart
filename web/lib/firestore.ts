import { connectFirestoreEmulator, getFirestore, type Firestore } from "firebase/firestore";
import { USE_EMULATORS, getFirebaseApp } from "./firebase";
let d: Firestore | undefined;
export const db = () => { if (!d) { d = getFirestore(getFirebaseApp()); if (USE_EMULATORS) connectFirestoreEmulator(d, "127.0.0.1", 8080); } return d; };
