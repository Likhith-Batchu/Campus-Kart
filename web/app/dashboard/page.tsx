"use client";
import Link from "next/link";
import { useState } from "react";
import { PackageOpen } from "lucide-react";
import { api } from "@/lib/data-service";
import { toast, useAsync } from "@/lib/hooks";
import type { ListingView, Status } from "@/lib/types";
import { Empty, Page, Placeholder, Skel } from "@/components/ui";
function Row({ l, done }: { l: ListingView; done: () => void }) {
  const [p, setP] = useState(String(l.price));
  const act = async (fn: () => Promise<unknown>, m: string) => { try { await fn(); toast(m); done(); } catch (e) { toast((e as Error).message, "err"); } };
  return (<div className="card flex flex-wrap items-center gap-3 p-3">
    <Link href={`/product/${l.id}`} className="h-16 w-20 shrink-0 overflow-hidden rounded-lg">{l.imageUrls[0] ? <img src={l.imageUrls[0]} alt="" className="h-full w-full object-cover" /> : <Placeholder cat={l.category} className="h-full w-full" />}</Link>
    <div className="min-w-0 flex-1"><Link href={`/product/${l.id}`} className="line-clamp-1 font-semibold hover:underline">{l.title}</Link><p className="text-xs text-slate-500">{l.favouriteCount} favourites</p></div>
    <div className="flex items-center gap-1.5"><span className="text-sm text-slate-500">₹</span><input aria-label="Price" inputMode="numeric" className="input w-24" value={p} onChange={(e) => setP(e.target.value)} />
      <button className="btn-ghost" disabled={+p === l.price} onClick={() => act(() => api.setPrice(l.id, Number(p)), "Price updated")}>Update price</button></div>
    <div className="flex flex-wrap gap-1.5"><Link href={`/sell/${l.id}`} className="btn-ghost">Edit</Link>
      {l.status === "active" && <><button className="btn-ghost" onClick={() => act(() => api.setStatus(l.id, "sold"), "Marked as sold")}>Mark sold</button><button className="btn-ghost" onClick={() => act(() => api.setStatus(l.id, "inactive"), "Listing deactivated")}>Deactivate</button></>}
      {l.status !== "active" && <button className="btn-ghost" onClick={() => act(() => api.setStatus(l.id, "active"), "Listing is live again")}>Reactivate</button>}
      <button className="btn-ghost !text-red-600" onClick={() => confirm(`Delete "${l.title}"? This cannot be undone.`) && act(() => api.removeListing(l.id), "Listing deleted")}>Delete</button></div></div>);
}
export default function Dashboard() {
  const { data, loading, reload } = useAsync(() => api.myListings(), []); const [tab, setTab] = useState<Status>("active");
  const n = (s: Status) => data?.filter((l) => l.status === s).length ?? 0; const rows = data?.filter((l) => l.status === tab) ?? [];
  return (<Page><div className="mb-5 flex items-center justify-between"><h1 className="text-3xl font-bold">My Listings</h1><Link href="/sell" className="btn-accent">Sell an Item</Link></div>
    <div className="mb-5 grid grid-cols-3 gap-3">{[["Active", n("active")], ["Sold", n("sold")], ["Favourites received", data?.reduce((a, l) => a + l.favouriteCount, 0) ?? 0]].map(([k, v]) => <div key={k} className="card p-4"><p className="text-3xl font-extrabold text-navy">{v}</p><p className="text-sm text-slate-500">{k}</p></div>)}</div>
    <div className="mb-4 flex gap-2" role="tablist">{(["active", "sold", "inactive"] as Status[]).map((s) => <button key={s} role="tab" aria-selected={tab === s} onClick={() => setTab(s)} className={`chip !px-4 !py-1.5 text-sm capitalize ${tab === s ? "!border-navy !bg-navy text-white" : ""}`}>{s} ({n(s)})</button>)}</div>
    {loading ? <Skel className="h-28" /> : rows.length ? <div className="space-y-3">{rows.map((l) => <Row key={l.id + l.price + l.status} l={l} done={reload} />)}</div>
      : <Empty icon={PackageOpen} title={`No ${tab} listings`} text="Listings you publish show up here, where you can edit prices and photos any time." href="/sell" cta="Sell an Item" />}</Page>);
}
