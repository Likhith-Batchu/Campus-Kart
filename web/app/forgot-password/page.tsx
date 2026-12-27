"use client";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth, authError } from "@/lib/firebase-auth";
import { EMAIL_MSG, EMAIL_RE } from "@/lib/validation";
import { toast } from "@/lib/hooks";
import { AuthCard } from "@/components/AuthCard";
import { Field } from "@/components/ListingForm";
const schema = z.object({ email: z.string().trim().toLowerCase().regex(EMAIL_RE, EMAIL_MSG) });
type V = z.infer<typeof schema>;
export default function Forgot() {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<V>({ resolver: zodResolver(schema) });
  const submit = async (v: V) => { try { await sendPasswordResetEmail(auth(), v.email); setSent(true); } catch (e) { const c = (e as { code?: string }).code; if (c === "auth/user-not-found") setSent(true); else toast(authError(e), "err"); } };
  return <AuthCard title="Reset your password" sub="Enter your VIT email and we will send you a reset link.">
    {sent ? <p className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">If an account exists for that email, a reset link is on its way.</p> :
      <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4"><Field label="VIT email" err={errors.email?.message}><input type="email" className="input" {...register("email")} /></Field>
        <button disabled={isSubmitting} className="btn-primary w-full">Send reset link</button></form>}
    <Link href="/login" className="text-sm font-semibold text-navy hover:underline">Back to log in</Link></AuthCard>;
}
