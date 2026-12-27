"use client";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createUserWithEmailAndPassword, sendEmailVerification, updateProfile } from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, authError } from "@/lib/firebase-auth";
import { db } from "@/lib/firestore";
import { EMAIL_MSG, EMAIL_RE, PHONE_RE } from "@/lib/validation";
import { toast } from "@/lib/hooks";
import { AuthCard } from "@/components/AuthCard";
import { Field } from "@/components/ListingForm";
const schema = z.object({ firstName: z.string().trim().min(1, "Enter your first name").max(40), lastName: z.string().trim().min(1, "Enter your last name").max(40),
  email: z.string().trim().toLowerCase().regex(EMAIL_RE, EMAIL_MSG), phone: z.string().trim().regex(PHONE_RE, "Enter a 10-digit Indian mobile number"),
  password: z.string().min(8, "Use at least 8 characters"), confirm: z.string() }).refine((v) => v.password === v.confirm, { message: "Passwords do not match", path: ["confirm"] });
type V = z.infer<typeof schema>;
export default function Register() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<V>({ resolver: zodResolver(schema) });
  const submit = async (v: V) => { try {
    const { user } = await createUserWithEmailAndPassword(auth(), v.email, v.password);
    await updateProfile(user, { displayName: `${v.firstName} ${v.lastName}` });
    await setDoc(doc(db(), "users", user.uid), { uid: user.uid, firstName: v.firstName, lastName: v.lastName, email: v.email, phoneNumber: v.phone, phoneVisible: false,
      campusId: "vit-chennai", verified: false, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    await sendEmailVerification(user, { url: `${location.origin}/login` });
    toast("Account created. Check your inbox for the verification link.");
  } catch (e) { toast(authError(e), "err"); } };
  return <AuthCard title="Create your account" sub="Only VIT Chennai students can join. We will email you a verification link.">
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
      <div className="grid grid-cols-2 gap-3"><Field label="First name" err={errors.firstName?.message}><input className="input" autoComplete="given-name" {...register("firstName")} /></Field>
        <Field label="Last name" err={errors.lastName?.message}><input className="input" autoComplete="family-name" {...register("lastName")} /></Field></div>
      <Field label="VIT email" err={errors.email?.message}><input type="email" className="input" placeholder="firstname.lastname@vitstudent.ac.in" {...register("email")} /></Field>
      <Field label="Phone number" err={errors.phone?.message} hint="Stays private unless you choose to show it on your listings."><input inputMode="numeric" className="input" autoComplete="tel-national" {...register("phone")} /></Field>
      <Field label="Password" err={errors.password?.message}><input type="password" autoComplete="new-password" className="input" {...register("password")} /></Field>
      <Field label="Confirm password" err={errors.confirm?.message}><input type="password" autoComplete="new-password" className="input" {...register("confirm")} /></Field>
      <button disabled={isSubmitting} className="btn-primary w-full">Create account</button></form>
    <p className="text-sm">Already registered? <Link href="/login" className="font-semibold text-navy hover:underline">Log in</Link></p></AuthCard>;
}
