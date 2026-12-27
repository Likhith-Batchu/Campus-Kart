"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { BadgeCheck, Flag, MapPin, MessageCircle, Pencil, SearchX } from "lucide-react";
import { api, currentUserId } from "@/lib/data-service";
import { toast, useAsync } from "@/lib/hooks";
import { catOf, condLabel, inr, stamp } from "@/lib/catalog";
import { FavButton } from "@/components/ProductCard";
import { PriceChart } from "@/components/PriceChart";
import { Empty, Page, Placeholder, Skel } from "@/components/ui";
export default function ProductPage() {
  const { id } = useParams<{ id: string }>(); const router = useRouter(); const [i, setI] = useState(0);
  const { data: l, loading, error } = useAsync(() => api.listing(id), [id]); const { data: hist } = useAsync(() => api.history(id), [id]);
  if (loading) return <Page><div className="grid gap-6 md:grid-cols-2"><Skel className="h-96" /><Skel className="h-96" /></div></Page>;
  if (error || !l) return <Page><Empty icon={SearchX} title="Listing not found" text={error || "It may have been removed."} href="/browse" cta="Browse listings" /></Page>;
  const mine = l.sellerId === currentUserId; const s = l.seller;
  const chat = async () => { try { router.push(`/messages?c=${await api.startConversation(l.id)}`); } catch (e) { toast((e as Error).message, "err"); } };
  return (<Page>
    {l.status !== "active" && <p className="mb-4 rounded-xl bg-slate-900 px-4 py-2 text-sm text-white">This listing is {l.status} and hidden from search.</p>}
    <div className="grid gap-8 md:grid-cols-[1.1fr_1fr]">
      <div className="space-y-3"><div className="relative aspect-[4/3] overflow-hidden rounded-2xl border bg-white">{l.imageUrls[i] ? <img src={l.imageUrls[i]} alt={l.title} className="h-full w-full object-cover" /> : <Placeholder cat={l.category} className="h-full w-full" />}
        <FavButton id={l.id} initial={l.fav} className="absolute right-3 top-3" /></div>
        {l.imageUrls.length > 1 && <div className="flex gap-2">{l.imageUrls.map((u, k) => <button key={u} aria-label={`Photo ${k + 1}`} onClick={() => setI(k)} className={`h-16 w-20 overflow-hidden rounded-lg border-2 ${k === i ? "border-navy" : "border-transparent"}`}><img src={u} alt="" className="h-full w-full object-cover" /></button>)}</div>}</div>
      <div className="space-y-4">
        <div><p className="text-sm text-slate-500">{catOf(l.category).label}</p><h1 className="text-3xl font-extrabold">{l.title}</h1></div>
        <div className="flex flex-wrap items-center gap-3"><span className="text-4xl font-extrabold text-navy">{inr(l.price)}</span>
          {l.prevPrice && l.prevPrice > l.price && <s className="text-slate-400">{inr(l.prevPrice)}</s>}<span className="chip">{l.negotiable ? "Negotiable" : "Non-negotiable"}</span><span className="chip">{condLabel(l.condition)}</span></div>
        {l.campusLocation && <p className="flex items-center gap-1.5 text-sm text-slate-600"><MapPin className="h-4 w-4" />Pickup: {l.campusLocation}</p>}
        <p className="whitespace-pre-line text-slate-700">{l.description}</p><p className="text-xs text-slate-500">Posted {stamp(l.createdAt)}</p>
        <div className="card space-y-3 p-5">
          <div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-full bg-navy font-bold text-white">{s.name[0]}</div>
            <div><p className="flex items-center gap-1 font-semibold">{s.name}<BadgeCheck className="h-4 w-4 text-emerald-600" aria-label="Verified student" /></p><p className="text-xs text-slate-500">{s.branch}</p></div></div>
          {mine ? <Link href={`/sell/${l.id}`} className="btn-primary w-full"><Pencil className="h-4 w-4" />Edit this listing</Link> : <>
            <button onClick={chat} className="btn-primary w-full"><MessageCircle className="h-4 w-4" />Message seller</button>
            {s.phoneVisible ? <div className="grid grid-cols-2 gap-2"><a className="btn-ghost" href={`tel:+91${s.phone}`}>Call seller</a>
              <a className="btn-ghost" target="_blank" rel="noreferrer" href={`https://wa.me/91${s.phone}?text=${encodeURIComponent(`Hi, I saw "${l.title}" on CampusKart.`)}`}>WhatsApp</a></div>
              : <p className="text-xs text-slate-500">This seller keeps their number private. Use in-app messages.</p>}
            <button className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-red-600" onClick={() => toast("Report sent. Our team will review this listing.")}><Flag className="h-3.5 w-3.5" />Report this listing</button></>}
        </div>
      </div></div>
    <section className="card mt-8 p-5"><h2 className="mb-1 text-xl font-bold">Price history</h2><p className="mb-3 text-sm text-slate-500">Current price {inr(l.price)}</p>
      {hist && <><PriceChart data={hist} /><ul className="mt-3 divide-y text-sm">{[...hist].reverse().map((p, k) => <li key={k} className="flex justify-between py-1.5"><span>{p.type === "initial" ? "Listed at" : p.oldPrice! > p.newPrice ? "Dropped to" : "Raised to"} {inr(p.newPrice)}</span><span className="text-slate-500">{stamp(p.createdAt)}</span></li>)}</ul></>}</section>
  </Page>);
}
