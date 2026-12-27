"use client";
import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Navbar } from "./Navbar";
import { Page, Skel } from "./ui";
const AUTH_PAGES = ["/login", "/register", "/verify-email", "/forgot-password"];
// Route guard: marketplace pages need a signed-in user with a verified email. Firestore rules enforce the same on the server side.
export function Shell({ children }: { children: ReactNode }) {
  const { status, error, logout } = useAuth(); const path = usePathname(); const router = useRouter();
  const info = path.startsWith("/info"); const authPage = AUTH_PAGES.includes(path);
  const target = status === "anon" && !authPage && !info ? "/login" : status === "unverified" && path !== "/verify-email" && !info ? "/verify-email" : status === "ready" && authPage ? "/" : null;
  useEffect(() => { if (target) router.replace(target); }, [target, router]);
  if (status === "error") return <Page><div className="card mx-auto mt-10 max-w-md space-y-3 p-6"><h1 className="text-xl font-bold">We could not load your account</h1><p className="text-sm text-slate-600">{error}</p><button className="btn-primary" onClick={logout}>Log out</button></div></Page>;
  if (status === "loading" || target) return <Page><Skel className="h-64" /></Page>;
  return <>{status === "ready" && <Navbar />}{children}</>;
}
