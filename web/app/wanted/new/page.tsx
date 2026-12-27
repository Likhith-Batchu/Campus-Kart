"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CATEGORIES, CONDITIONS } from "@/lib/catalog";
import { api } from "@/lib/data-service";
import { toast } from "@/lib/hooks";
import { Field, ImagePicker } from "@/components/ListingForm";
import { Page } from "@/components/ui";
const schema = z.object({ title: z.string().min(3, "Use at least 3 characters").max(100), category: z.string().min(1, "Pick a category"), description: z.string().min(10, "Describe what you need"),
  maxBudget: z.string().regex(/^\d+$/, "Enter whole rupees, digits only").refine((v) => +v > 0, "Budget must be above ₹0"), preferredCondition: z.string().optional(),
  expiry: z.string().min(1, "Choose an expiry date").refine((v) => +new Date(v + "T23:59:59") > Date.now(), "Expiry must be in the future") });
type V = z.infer<typeof schema>;
export default function NewWanted() {
  const router = useRouter(); const [imgs, setImgs] = useState<string[]>([]);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<V>({ resolver: zodResolver(schema), defaultValues: { category: "", preferredCondition: "" } });
  const submit = async (v: V) => { try { const id = await api.createWanted({ title: v.title, category: v.category, description: v.description, maxBudget: +v.maxBudget, preferredCondition: v.preferredCondition || undefined, imageUrl: imgs[0], expiresAt: new Date(v.expiry + "T23:59:59").toISOString() });
    toast("Request posted"); router.push(`/wanted/${id}`); } catch (e) { toast((e as Error).message, "err"); } };
  return (<Page><h1 className="mx-auto mb-5 max-w-2xl text-3xl font-bold">Post a request</h1>
    <form onSubmit={handleSubmit(submit)} noValidate className="card mx-auto max-w-2xl space-y-5 p-6">
      <Field label="What do you need?" err={errors.title?.message}><input className="input" placeholder="Second-hand mini fridge" {...register("title")} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Category" err={errors.category?.message}><select className="input" {...register("category")}><option value="">Select</option>{CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}</select></Field>
        <Field label="Maximum budget in ₹" err={errors.maxBudget?.message}><input inputMode="numeric" className="input" {...register("maxBudget")} /></Field>
        <Field label="Preferred condition (optional)"><select className="input" {...register("preferredCondition")}><option value="">Any</option>{CONDITIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
        <Field label="Request expires on" err={errors.expiry?.message}><input type="date" className="input" {...register("expiry")} /></Field></div>
      <Field label="Details" err={errors.description?.message}><textarea rows={4} className="input" {...register("description")} /></Field>
      <div><p className="mb-1.5 text-sm font-medium">Reference photo (optional)</p><ImagePicker urls={imgs} max={1} onChange={setImgs} /></div>
      <button disabled={isSubmitting} className="btn-primary w-full">Post request</button></form></Page>);
}
