"use client";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { doc, getDoc, serverTimestamp, writeBatch } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { auth } from "./firebase-auth";
import { db } from "./firestore";
import { api } from "./data-service";
type Status = "loading" | "anon" | "unverified" | "ready" | "error";
interface Ctx { status: Status; user: User | null; name: string; error: string; refresh: () => Promise<void>; logout: () => Promise<void> }
const C = createContext<Ctx>({ status: "loading", user: null, name: "", error: "", refresh: async () => {}, logout: async () => {} });
export const useAuth = () => useContext(C);
// Runs after the email is verified: marks the profile verified and publishes the non-sensitive public profile.
async function ensureProfile(u: User) {
  const r = doc(db(), "users", u.uid); const d = (await getDoc(r)).data();
  if (!d) throw new Error("Your student profile is missing. Please contact support.");
  const b = writeBatch(db()); if (!d.verified) b.update(r, { verified: true, updatedAt: serverTimestamp() });
  b.set(doc(db(), "publicProfiles", u.uid), { firstName: d.firstName, lastName: d.lastName, phoneVisible: !!d.phoneVisible, phoneNumber: d.phoneVisible ? d.phoneNumber : null, verified: true });
  await b.commit(); return d.firstName as string;
}
export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter(); const [status, setStatus] = useState<Status>("loading"); const [user, setUser] = useState<User | null>(null); const [name, setName] = useState(""); const [error, setError] = useState("");
  const settle = useCallback(async (u: User | null) => {
    setUser(u);
    if (!u) { api.reset(); setName(""); return setStatus("anon"); }
    if (!u.emailVerified) return setStatus("unverified");
    try { setName(await ensureProfile(u)); await api.init(u.uid); setStatus("ready"); } catch (e) { setError((e as Error).message); setStatus("error"); }
  }, []);
  useEffect(() => onAuthStateChanged(auth(), settle), [settle]);
  const refresh = useCallback(async () => { const u = auth().currentUser; if (!u) return; await u.reload(); await u.getIdToken(true); await settle(auth().currentUser); }, [settle]);
  const logout = useCallback(async () => { await signOut(auth()); api.reset(); router.push("/login"); }, [router]);
  return <C.Provider value={{ status, user, name, error, refresh, logout }}>{children}</C.Provider>;
}
