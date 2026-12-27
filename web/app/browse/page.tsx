"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SearchX, SlidersHorizontal } from "lucide-react";
import { api } from "@/lib/data-service";
import { useAsync } from "@/lib/hooks";
import { CATEGORIES, CONDITIONS } from "@/lib/catalog";
import type { ListingQuery } from "@/lib/types";
import { ProductCard } from "@/components/ProductCard";
import { Empty, Grid, GridSkeleton, Page } from "@/components/ui";
function Browse() {
  const sp = useSearchParams();
  const [f, setF] = useState<ListingQuery>({ q: sp.get("q") ?? "", category: sp.get("category") ?? "", sort: "new", negotiable: "all", conditions: [] }); const [open, setOpen] = useState(false);
  useEffect(() => setF((x) => ({ ...x, q: sp.get("q") ?? "", category: sp.get("category") ?? "" })), [sp]);
  const set = (p: Partial<ListingQuery>) => setF((x) => ({ ...x, ...p })); const num = (v: string) => (v === "" ? undefined : Number(v));
  const { data, loading } = useAsync(() => api.listings(f), [JSON.stringify(f)]);
  const reset = () => setF({ q: "", category: "", sort: "new", negotiable: "all", conditions: [] });
  return (<Page>
    <div className="mb-4 flex flex-wrap items-center gap-3"><h1 className="text-3xl font-bold">Browse</h1>
      <input aria-label="Search" className="input max-w-xs" placeholder="Search by title or description" value={f.q} onChange={(e) => set({ q: e.target.value })} />
      <select aria-label="Sort" className="input ml-auto w-auto" value={f.sort} onChange={(e) => set({ sort: e.target.value as ListingQuery["sort"] })}><option value="new">Newest</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select>
      <button className="btn-ghost lg:hidden" onClick={() => setOpen(!open)}><SlidersHorizontal className="h-4 w-4" />Filters</button></div>
    <div className="grid gap-6 lg:grid-cols-[250px_1fr]">
      <aside className={`card space-y-5 self-start p-4 ${open ? "block" : "hidden lg:block"}`}>
        <div><p className="mb-2 text-sm font-semibold">Category</p><div className="flex flex-wrap gap-1.5"><button className={`chip ${!f.category ? "!border-navy !bg-navy text-white" : ""}`} onClick={() => set({ category: "" })}>All</button>
          {CATEGORIES.map((c) => <button key={c.slug} className={`chip ${f.category === c.slug ? "!border-navy !bg-navy text-white" : ""}`} onClick={() => set({ category: c.slug })}>{c.label}</button>)}</div></div>
        <div><p className="mb-2 text-sm font-semibold">Price in ₹</p><div className="flex gap-2"><input aria-label="Minimum price" type="number" min={0} placeholder="Min" className="input" onChange={(e) => set({ min: num(e.target.value) })} /><input aria-label="Maximum price" type="number" min={0} placeholder="Max" className="input" onChange={(e) => set({ max: num(e.target.value) })} /></div></div>
        <div><p className="mb-2 text-sm font-semibold">Condition</p>{CONDITIONS.map(([v, l]) => <label key={v} className="flex items-center gap-2 py-0.5 text-sm"><input type="checkbox" checked={f.conditions?.includes(v)} onChange={(e) => set({ conditions: e.target.checked ? [...(f.conditions ?? []), v] : f.conditions?.filter((c) => c !== v) })} />{l}</label>)}</div>
        <div><p className="mb-2 text-sm font-semibold">Price type</p><select aria-label="Negotiability" className="input" value={f.negotiable} onChange={(e) => set({ negotiable: e.target.value as ListingQuery["negotiable"] })}><option value="all">All</option><option value="yes">Negotiable</option><option value="no">Non-negotiable</option></select></div>
        <button className="btn-ghost w-full" onClick={reset}>Clear filters</button></aside>
      <section>{loading ? <GridSkeleton n={6} /> : data?.length ? <><p className="mb-3 text-sm text-slate-500">{data.length} listings</p><Grid>{data.map((l) => <ProductCard key={l.id} l={l} />)}</Grid></>
        : <Empty icon={SearchX} title="Nothing matches yet" text="Try removing a filter, or post a request in Wanted so sellers can find you." href="/wanted/new" cta="Post a request" />}</section>
    </div></Page>);
}
export default function Wrapped() { return <Suspense><Browse /></Suspense>; }
