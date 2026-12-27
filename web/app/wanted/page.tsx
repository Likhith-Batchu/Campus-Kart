"use client";
import Link from "next/link";
import { useState } from "react";
import { Megaphone, Plus } from "lucide-react";
import { api } from "@/lib/data-service";
import { useAsync } from "@/lib/hooks";
import { CATEGORIES, catOf, condLabel, inr, left } from "@/lib/catalog";
import { Empty, Page, Skel } from "@/components/ui";
export default function Wanted() {
  const [cat, setCat] = useState(""); const [min, setMin] = useState("");
  const { data, loading } = useAsync(() => api.wanted({ category: cat, min: min === "" ? undefined : Number(min) }), [cat, min]);
  return (<Page><div className="mb-5 flex flex-wrap items-center gap-3"><h1 className="text-3xl font-bold">Wanted</h1>
    <select aria-label="Category" className="input ml-auto w-auto" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">All categories</option>{CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}</select>
    <input aria-label="Minimum budget" type="number" min={0} placeholder="Budget at least ₹" className="input w-44" value={min} onChange={(e) => setMin(e.target.value)} />
    <Link href="/wanted/new" className="btn-accent"><Plus className="h-4 w-4" />Post a request</Link></div>
    {loading ? <Skel className="h-40" /> : data?.length ? <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{data.map((w) => <Link key={w.id} href={`/wanted/${w.id}`} className="card flex flex-col gap-2 p-5">
      <span className="text-xs text-slate-500">{catOf(w.category).label}</span><h2 className="text-lg font-bold">{w.title}</h2><p className="line-clamp-2 text-sm text-slate-600">{w.description}</p>
      <div className="mt-auto flex items-center justify-between pt-2 text-sm"><span>Budget up to <b className="text-navy">{inr(w.maxBudget)}</b></span><span className="text-xs text-slate-500">{w.preferredCondition ? condLabel(w.preferredCondition) + ", " : ""}{left(w.expiresAt)}</span></div>
      <span className="text-xs text-slate-500">{w.owner.name}</span></Link>)}</div>
      : <Empty icon={Megaphone} title="No requests match" text="Be the first to ask. Sellers on campus will respond with their listings." href="/wanted/new" cta="Post a request" />}</Page>);
}
