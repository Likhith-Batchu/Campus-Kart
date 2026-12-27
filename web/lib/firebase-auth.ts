import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth";
import { USE_EMULATORS, getFirebaseApp } from "./firebase";
let a: Auth | undefined;
export const auth = () => { if (!a) { a = getAuth(getFirebaseApp()); if (USE_EMULATORS) connectAuthEmulator(a, "http://127.0.0.1:9099", { disableWarnings: true }); } return a; };
export const authError = (e: unknown) => {
  const c = (e as { code?: string }).code ?? "";
  const m: Record<string, string> = { "auth/email-already-in-use": "An account with this email already exists. Log in instead.", "auth/invalid-credential": "Email or password is incorrect.",
    "auth/wrong-password": "Email or password is incorrect.", "auth/user-not-found": "Email or password is incorrect.", "auth/too-many-requests": "Too many attempts. Wait a few minutes and try again.",
    "auth/network-request-failed": "Network problem. Check your connection and try again." };
  return m[c] ?? (e as Error).message ?? "Something went wrong.";
};
