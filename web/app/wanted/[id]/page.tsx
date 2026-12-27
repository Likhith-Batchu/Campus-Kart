"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { BadgeCheck, Flag, SearchX } from "lucide-react";
import { api, currentUserId } from "@/lib/data-service";
import { toast, useAsync } from "@/lib/hooks";
import { catOf, condLabel, inr, left } from "@/lib/catalog";
import { Empty, Page, Skel } from "@/components/ui";
export default function WantedDetail() {
  const { id } = useParams<{ id: string }>(); const [lid, setLid] = useState("");
  const { data: w, loading, error, reload } = useAsync(() => api.getWanted(id), [id]); const { data: all } = useAsync(() => api.listings(), []);
  if (loading) return <Page><Skel className="h-72" /></Page>;
  if (!w) return <Page><Empty icon={SearchX} title="Request not found" text={error} href="/wanted" cta="Back to Wanted" /></Page>;
  const owner = w.ownerId === currentUserId; const mine = (all ?? []).filter((l) => l.sellerId === currentUserId);
  const run = async (fn: () => Promise<unknown>, m: string) => { try { await fn(); toast(m); reload(); } catch (e) { toast((e as Error).message, "err"); } };
  return (<Page><div className="mx-auto max-w-2xl space-y-5">
    <div className="card space-y-3 p-6"><p className="text-sm text-slate-500">{catOf(w.category).label}</p><h1 className="text-3xl font-extrabold">{w.title}</h1>
      <p className="text-lg">Budget up to <b className="text-navy">{inr(w.maxBudget)}</b></p><p className="text-slate-700">{w.description}</p>
      <p className="flex flex-wrap items-center gap-2 text-sm text-slate-500">{w.preferredCondition && <span className="chip">{condLabel(w.preferredCondition)}</span>}<span>{left(w.expiresAt)}</span><span className="flex items-center gap-1">Requested by {w.owner.name}<BadgeCheck className="h-4 w-4 text-emerald-600" /></span></p>
      {w.status !== "active" && <p className="rounded-xl bg-slate-900 px-4 py-2 text-sm text-white">This request is {w.status}.</p>}
      {!owner && <button className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-red-600" onClick={() => toast("Report sent. Our team will review this request.")}><Flag className="h-3.5 w-3.5" />Report this request</button>}</div>
    {owner && w.status === "active" && <div className="flex gap-2"><button className="btn-primary" onClick={() => run(() => api.setWantedStatus(w.id, "fulfilled"), "Marked as fulfilled")}>Mark fulfilled</button>
      <button className="btn-ghost" onClick={() => run(() => api.setWantedStatus(w.id, "closed"), "Request closed")}>Close request</button></div>}
    {!owner && w.status === "active" && <div className="card space-y-3 p-5"><h2 className="font-bold">Respond with one of your listings</h2>
      {mine.length ? <div className="flex gap-2"><select aria-label="Your listing" className="input" value={lid} onChange={(e) => setLid(e.target.value)}><option value="">Choose a listing</option>{mine.map((l) => <option key={l.id} value={l.id}>{l.title}, {inr(l.price)}</option>)}</select>
        <button className="btn-primary" disabled={!lid} onClick={() => run(() => api.respond(w.id, lid), "Response sent")}>Respond</button></div>
        : <p className="text-sm text-slate-500">You have no active listings. <Link href="/sell" className="font-semibold text-navy underline">Sell an item</Link> first.</p>}</div>}
    <div><h2 className="mb-2 font-bold">Responses ({w.responses.length})</h2>{w.responses.length ? <ul className="space-y-2">{w.responses.map((r) => <li key={r.listingId}><Link href={`/product/${r.listingId}`} className="card block p-3 text-sm font-medium">{all?.find((l) => l.id === r.listingId)?.title ?? "View listing"}</Link></li>)}</ul> : <p className="text-sm text-slate-500">No responses yet.</p>}</div>
  </div></Page>);
}
