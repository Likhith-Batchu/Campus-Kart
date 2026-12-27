"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BadgeCheck, Search, Megaphone } from "lucide-react";
import { api } from "@/lib/data-service";
import { useAsync } from "@/lib/hooks";
import { CATEGORIES, catOf, inr, left } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";
import { Grid, GridSkeleton, SectionHead } from "@/components/ui";
export default function Home() {
  const router = useRouter(); const [q, setQ] = useState("");
  const { data: all, loading } = useAsync(() => api.listings(), []); const { data: wanted } = useAsync(() => api.wanted(), []);
  const featured = [...(all ?? [])].sort((a, b) => b.favouriteCount - a.favouriteCount).slice(0, 4);
  const popular = CATEGORIES.map((c) => ({ ...c, n: (all ?? []).filter((l) => l.category === c.slug).length })).sort((a, b) => b.n - a.n).slice(0, 5);
  const hero = featured[0];
  return (<>
    <section className="bg-navy text-white"><div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 md:grid-cols-[1.3fr_1fr] md:py-20">
      <div><p className="mb-5 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-sm"><BadgeCheck className="h-4 w-4 text-marigold" />Verified VIT Chennai students only</p>
        <h1 className="text-5xl font-extrabold leading-[1.02] md:text-7xl">Buy. Sell.<br />Connect.<br />All within VIT.</h1>
        <form className="relative mt-8 max-w-lg" onSubmit={(e) => { e.preventDefault(); router.push(`/browse?q=${encodeURIComponent(q)}`); }}>
          <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" /><input aria-label="Search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="What do you need this semester?" className="w-full rounded-full py-3.5 pl-12 pr-28 text-ink outline-none focus:ring-4 focus:ring-marigold/40" />
          <button className="btn-accent absolute right-1.5 top-1.5">Search</button></form></div>
      {hero && <Link href={`/product/${hero.id}`} className="hidden rotate-3 rounded-3xl bg-white p-5 text-ink shadow-2xl transition hover:rotate-0 md:block">
        <p className="text-sm text-slate-500">Most saved this week</p><p className="mt-1 text-xl font-bold">{hero.title}</p>
        <p className="mt-3 inline-block rounded-lg bg-marigold px-3 py-1 font-display text-3xl font-extrabold text-navy">{inr(hero.price)}</p>
        <p className="mt-3 text-sm text-slate-500">{hero.favouriteCount} students saved this. Sold by {hero.seller.name}.</p></Link>}
    </div></section>
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-8">
      <nav aria-label="Categories" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">{CATEGORIES.map((c) => <Link key={c.slug} href={`/browse?category=${c.slug}`} className="chip flex shrink-0 items-center gap-1.5 !py-2 text-sm transition hover:border-navy hover:bg-navy hover:text-white"><c.icon className="h-4 w-4" />{c.label}</Link>)}</nav>
      <section><SectionHead title="Featured" href="/browse" link="See all listings" />{loading ? <GridSkeleton n={4} /> : <Grid>{featured.map((l) => <ProductCard key={l.id} l={l} />)}</Grid>}</section>
      <section><SectionHead title="Recently added" />{loading ? <GridSkeleton n={8} /> : <Grid>{(all ?? []).slice(0, 8).map((l) => <ProductCard key={l.id} l={l} />)}</Grid>}</section>
      <section><SectionHead title="Popular categories" /><div className="grid grid-cols-2 gap-3 md:grid-cols-5">{popular.map((c) => <Link key={c.slug} href={`/browse?category=${c.slug}`} className="card flex flex-col gap-2 p-4"><c.icon className="h-6 w-6 text-navy" /><span className="font-semibold">{c.label}</span><span className="text-xs text-slate-500">{c.n} listings</span></Link>)}</div></section>
      <section><SectionHead title="Wanted by students" href="/wanted" link="See all requests" /><div className="grid gap-4 md:grid-cols-3">{(wanted ?? []).slice(0, 3).map((w) => <Link key={w.id} href={`/wanted/${w.id}`} className="card p-4">
        <p className="flex items-center gap-1.5 text-xs text-slate-500"><Megaphone className="h-3.5 w-3.5" />{catOf(w.category).label}</p><h3 className="mt-1 font-semibold">{w.title}</h3>
        <p className="mt-2 text-sm">Budget up to <b className="text-navy">{inr(w.maxBudget)}</b></p><p className="text-xs text-slate-500">{left(w.expiresAt)}</p></Link>)}</div></section>
    </div></>);
}
