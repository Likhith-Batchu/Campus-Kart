"use client";
import { useState } from "react";
import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { api } from "@/lib/data-service";
import { toast, useAsync } from "@/lib/hooks";
import { ProductCard } from "@/components/ProductCard";
import { Grid, Page, Skel } from "@/components/ui";
export default function Profile() {
  const { data: me, reload } = useAsync(() => api.profile(), []); const { data: mine } = useAsync(() => api.myListings(), []); const { data: favs } = useAsync(() => api.favourites(), []);
  if (!me) return <Page><Skel className="h-40" /></Page>;
  return (<Page><div className="card mb-8 flex flex-wrap items-center gap-5 p-6">
    <div className="grid h-16 w-16 place-items-center rounded-full bg-navy text-2xl font-bold text-white">{me.name[0]}</div>
    <div className="flex-1"><h1 className="flex items-center gap-1.5 text-2xl font-bold">{me.name}<BadgeCheck className="h-5 w-5 text-emerald-600" aria-label="Verified student" /></h1><p className="text-sm text-slate-500">{me.branch}, VIT Chennai</p></div>
    <label className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 text-sm"><input type="checkbox" checked={me.phoneVisible} onChange={async (e) => { await api.setPhoneVisible(e.target.checked); toast(e.target.checked ? "Your number is now visible on listings" : "Your number is now private"); reload(); }} />
      <span><b>Show my phone number on listings</b><br /><span className="text-xs text-slate-500">When off, buyers can only message you in the app.</span></span></label></div>
    <PhoneEditor phone={me.phone} onSaved={reload} />
    <h2 className="mb-3 text-xl font-bold">My listings</h2>{mine?.length ? <Grid>{mine.slice(0, 4).map((l) => <ProductCard key={l.id} l={l} />)}</Grid> : <p className="text-sm text-slate-500">Nothing listed yet.</p>}
    <Link href="/dashboard" className="mt-3 inline-block text-sm font-semibold text-navy hover:underline">Manage all listings</Link>
    <h2 className="mb-3 mt-8 text-xl font-bold">Favourites</h2>{favs?.length ? <Grid>{favs.slice(0, 4).map((l) => <ProductCard key={l.id} l={l} />)}</Grid> : <p className="text-sm text-slate-500">No favourites yet.</p>}</Page>);
}

function PhoneEditor({ phone, onSaved }: { phone: string; onSaved: () => void }) {
  const [v, setV] = useState(phone);
  return <form className="card mb-8 flex flex-wrap items-end gap-3 p-4" onSubmit={async (e) => { e.preventDefault(); if (!/^[6-9]\d{9}$/.test(v)) return toast("Enter a valid 10-digit mobile number", "err");
    try { await api.setPhone(v); toast("Phone number updated"); onSaved(); } catch (x) { toast((x as Error).message, "err"); } }}>
    <label className="flex-1 text-sm font-medium">Phone number<input className="input mt-1.5" inputMode="numeric" value={v} onChange={(e) => setV(e.target.value)} /></label><button className="btn-primary">Save number</button></form>;
}
