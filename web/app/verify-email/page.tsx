"use client";
import { useEffect, useState } from "react";
import { sendEmailVerification } from "firebase/auth";
import { useAuth } from "@/lib/auth-context";
import { authError } from "@/lib/firebase-auth";
import { toast } from "@/lib/hooks";
import { AuthCard } from "@/components/AuthCard";
export default function VerifyEmail() {
  const { user, refresh, logout } = useAuth(); const [wait, setWait] = useState(0); const [busy, setBusy] = useState(false);
  useEffect(() => { if (wait <= 0) return; const t = setTimeout(() => setWait(wait - 1), 1000); return () => clearTimeout(t); }, [wait]);
  const resend = async () => { if (!user) return; try { await sendEmailVerification(user, { url: `${location.origin}/login` }); toast("Verification email sent"); setWait(60); } catch (e) { toast(authError(e), "err"); } };
  const check = async () => { setBusy(true); try { await refresh(); toast("Not verified yet. Open the link in the email first.", "err"); } finally { setBusy(false); } };
  return <AuthCard title="Verify your email" sub={`We sent a verification link to ${user?.email ?? "your VIT email"}. Open it, then come back here. Check your spam folder if you cannot find it.`}>
    <button className="btn-primary w-full" disabled={busy} onClick={check}>I have verified my email</button>
    <button className="btn-ghost w-full" disabled={wait > 0} onClick={resend}>{wait > 0 ? `Resend available in ${wait}s` : "Resend verification email"}</button>
    <button className="text-sm font-semibold text-navy hover:underline" onClick={logout}>Use a different account</button></AuthCard>;
}
