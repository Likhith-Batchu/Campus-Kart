"use client";
import Link from "next/link";
import { useState } from "react";
import { BadgeCheck, Heart } from "lucide-react";
import { api } from "@/lib/data-service";
import { toast } from "@/lib/hooks";
import { ago, condLabel, inr } from "@/lib/catalog";
import type { ListingView } from "@/lib/types";
import { Placeholder } from "./ui";
export function FavButton({ id, initial, className = "", onChange }: { id: string; initial: boolean; className?: string; onChange?: () => void }) {
  const [on, setOn] = useState(initial);
  return <button aria-label={on ? "Remove from favourites" : "Add to favourites"} aria-pressed={on} className={`grid h-9 w-9 place-items-center rounded-full bg-white/95 shadow transition hover:scale-110 ${className}`}
    onClick={async () => { const v = await api.toggleFav(id); setOn(v); toast(v ? "Saved to favourites" : "Removed from favourites"); onChange?.(); }}>
    <Heart className={`h-4 w-4 ${on ? "fill-red-500 text-red-500" : "text-slate-600"}`} /></button>;
}
export function ProductCard({ l, onFav }: { l: ListingView; onFav?: () => void }) {
  const drop = l.prevPrice && l.prevPrice > l.price ? Math.round((1 - l.price / l.prevPrice) * 100) : 0;
  return (
    <div className="card group relative overflow-hidden">
      <Link href={`/product/${l.id}`}>
        <div className="aspect-[4/3] overflow-hidden">{l.imageUrls[0] ? <img src={l.imageUrls[0]} alt={l.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <Placeholder cat={l.category} className="h-full w-full" />}</div>
        <div className="space-y-1.5 p-3.5">
          <h3 className="line-clamp-1 text-sm font-semibold">{l.title}</h3>
          <div className="flex items-baseline gap-2"><span className="text-lg font-extrabold text-navy">{inr(l.price)}</span>
            {drop > 0 && <><s className="text-xs text-slate-400">{inr(l.prevPrice!)}</s><span className="text-xs font-bold text-emerald-600">{drop}% off</span></>}</div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500"><span className="chip !px-2 !py-0.5">{condLabel(l.condition)}</span><span>{l.negotiable ? "Negotiable" : "Fixed price"}</span></div>
          <div className="flex items-center gap-1 text-[11px] text-slate-500"><BadgeCheck className="h-3.5 w-3.5 text-emerald-600" /><span className="truncate">{l.seller.name}</span><span>{ago(l.createdAt)}</span></div>
        </div>
      </Link>
      <FavButton id={l.id} initial={l.fav} className="absolute right-2.5 top-2.5" onChange={onFav} />
      {l.status !== "active" && <span className="absolute left-2.5 top-2.5 rounded-full bg-slate-900/80 px-2.5 py-1 text-xs font-semibold capitalize text-white">{l.status}</span>}
    </div>);
}
