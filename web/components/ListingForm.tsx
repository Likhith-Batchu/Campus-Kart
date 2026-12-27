"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { ImagePlus, X } from "lucide-react";
import { CATEGORIES, CONDITIONS } from "@/lib/catalog";
import { api } from "@/lib/data-service";
import { toast } from "@/lib/hooks";
import type { ListingView } from "@/lib/types";
export function Field({ label, err, hint, children }: { label: string; err?: string; hint?: string; children: ReactNode }) {
  return <label className="block space-y-1.5"><span className="text-sm font-medium">{label}</span>{children}
    {hint && !err && <span className="block text-xs text-slate-500">{hint}</span>}{err && <span role="alert" className="block text-xs font-medium text-red-600">{err}</span>}</label>;
}
export function ImagePicker({ urls, onChange, max = 8 }: { urls: string[]; onChange: (u: string[]) => void; max?: number }) {
  return <div className="flex flex-wrap gap-2">{urls.map((u, i) => <div key={u} className="relative h-20 w-20 overflow-hidden rounded-xl border"><img src={u} alt="" className="h-full w-full object-cover" />
    <button type="button" aria-label="Remove image" className="absolute right-1 top-1 rounded-full bg-black/60 p-0.5 text-white" onClick={() => onChange(urls.filter((_, j) => j !== i))}><X className="h-3 w-3" /></button></div>)}
    {urls.length < max && <label className="grid h-20 w-20 cursor-pointer place-items-center rounded-xl border-2 border-dashed border-slate-300 text-slate-400 hover:border-navy hover:text-navy"><ImagePlus />
      <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { onChange([...urls, ...Array.from(e.target.files ?? []).map((f) => URL.createObjectURL(f))].slice(0, max)); e.target.value = ""; }} /></label>}</div>;
}
const schema = z.object({
  title: z.string().min(3, "Use at least 3 characters").max(100, "Keep it under 100 characters"), category: z.string().min(1, "Pick a category"),
  price: z.string().regex(/^\d+$/, "Enter whole rupees, digits only").refine((v) => +v > 0 && +v < 10000000, "Enter a price above ₹0"),
  description: z.string().min(10, "Add a few more details so buyers know what they get").max(3000), condition: z.string().min(1, "Pick a condition"),
  negotiable: z.enum(["yes", "no"]), campusLocation: z.string().max(80).optional() });
type V = z.infer<typeof schema>;
export function ListingForm({ initial }: { initial?: ListingView }) {
  const router = useRouter(); const [prog, setProg] = useState<number | null>(null); const [imgs, setImgs] = useState<string[]>(initial?.imageUrls ?? []);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<V>({ resolver: zodResolver(schema), defaultValues: initial ? { title: initial.title, category: initial.category,
    price: String(initial.price), description: initial.description, condition: initial.condition, negotiable: initial.negotiable ? "yes" : "no", campusLocation: initial.campusLocation ?? "" } : { negotiable: "yes", category: "", condition: "" } });
  const submit = async (v: V) => { try {
    const id = await api.saveListing({ title: v.title, category: v.category, price: +v.price, description: v.description, condition: v.condition, negotiable: v.negotiable === "yes", campusLocation: v.campusLocation || undefined, imageUrls: imgs }, initial?.id, setProg);
    toast(initial ? "Listing saved" : "Listing published"); router.push(`/product/${id}`);
  } catch (e) { setProg(null); toast((e as Error).message, "err"); } };
  return (
    <form onSubmit={handleSubmit(submit)} className="card mx-auto max-w-2xl space-y-5 p-6" noValidate>
      <Field label="Title" err={errors.title?.message}><input className="input" placeholder="Casio fx-991EX calculator" {...register("title")} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Category" err={errors.category?.message}><select className="input" {...register("category")}><option value="">Select</option>{CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}</select></Field>
        <Field label="Price in ₹" err={errors.price?.message} hint={initial ? "Changing the price is recorded in the price history." : undefined}><input inputMode="numeric" className="input" placeholder="750" {...register("price")} /></Field>
        <Field label="Condition" err={errors.condition?.message}><select className="input" {...register("condition")}><option value="">Select</option>{CONDITIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
        <Field label="Price type"><select className="input" {...register("negotiable")}><option value="yes">Negotiable</option><option value="no">Non-negotiable</option></select></Field>
      </div>
      <Field label="Description" err={errors.description?.message}><textarea rows={5} className="input" placeholder="Age, what is included, any wear or defects" {...register("description")} /></Field>
      <Field label="Pickup spot on campus (optional)"><input className="input" placeholder="MB Library entrance" {...register("campusLocation")} /></Field>
      <div><p className="mb-1.5 text-sm font-medium">Photos (optional)</p><ImagePicker urls={imgs} onChange={setImgs} />
        <p className="mt-1.5 text-xs text-slate-500">No photos? Your listing shows a placeholder for its category.</p></div>
      {prog !== null && <div role="progressbar" aria-label="Upload progress" aria-valuenow={prog} className="h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full bg-marigold transition-all" style={{ width: `${prog}%` }} /></div>}
      <button disabled={isSubmitting} className="btn-primary w-full">{initial ? "Save changes" : "Publish listing"}</button>
    </form>);
}
