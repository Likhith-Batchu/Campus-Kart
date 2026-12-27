"use client";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth, authError } from "@/lib/firebase-auth";
import { EMAIL_MSG, EMAIL_RE } from "@/lib/validation";
import { toast } from "@/lib/hooks";
import { AuthCard } from "@/components/AuthCard";
import { Field } from "@/components/ListingForm";
const schema = z.object({ email: z.string().trim().toLowerCase().regex(EMAIL_RE, EMAIL_MSG), password: z.string().min(1, "Enter your password") });
type V = z.infer<typeof schema>;
export default function Login() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<V>({ resolver: zodResolver(schema) });
  const submit = async (v: V) => { try { await signInWithEmailAndPassword(auth(), v.email, v.password); } catch (e) { toast(authError(e), "err"); } };
  return <AuthCard title="Log in" sub="Buy. Sell. Connect. All within VIT.">
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
      <Field label="VIT email" err={errors.email?.message}><input type="email" autoComplete="email" className="input" placeholder="firstname.lastname@vitstudent.ac.in" {...register("email")} /></Field>
      <Field label="Password" err={errors.password?.message}><input type="password" autoComplete="current-password" className="input" {...register("password")} /></Field>
      <button disabled={isSubmitting} className="btn-primary w-full">Log in</button></form>
    <div className="flex justify-between text-sm"><Link href="/forgot-password" className="font-semibold text-navy hover:underline">Forgot password?</Link><Link href="/register" className="font-semibold text-navy hover:underline">Create an account</Link></div></AuthCard>;
}
