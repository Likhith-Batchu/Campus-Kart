"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Home, Store, Megaphone, Heart, MessageCircle, Bell, LayoutGrid, User, Search, Menu, X, Plus, LogOut } from "lucide-react";
import { useAsync } from "@/lib/hooks";
import { useAuth } from "@/lib/auth-context";
import { api } from "@/lib/data-service";
const NAV = [["/", "Home", Home], ["/browse", "Browse", Store], ["/wanted", "Wanted", Megaphone], ["/favourites", "Favourites", Heart],
  ["/messages", "Messages", MessageCircle], ["/notifications", "Notifications", Bell], ["/dashboard", "My Listings", LayoutGrid], ["/profile", "Profile", User]] as const;
function SearchBox({ className = "", onDone }: { className?: string; onDone?: () => void }) {
  const router = useRouter(); const [q, setQ] = useState("");
  return <form role="search" className={`relative ${className}`} onSubmit={(e) => { e.preventDefault(); router.push(`/browse?q=${encodeURIComponent(q)}`); onDone?.(); }}>
    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" /><input aria-label="Search listings" className="input pl-9" placeholder="Search calculators, books, cycles" value={q} onChange={(e) => setQ(e.target.value)} /></form>;
}
export function Navbar() {
  const path = usePathname(); const [open, setOpen] = useState(false); const { logout, name } = useAuth();
  const { data: c } = useAsync(() => api.counts(), [path]);
  const badge = (h: string) => (h === "/messages" ? c?.msgs : h === "/notifications" ? c?.notifs : 0);
  const on = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));
  const Badge = ({ h }: { h: string }) => (badge(h) ? <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-marigold px-1 text-[10px] font-bold text-navy">{badge(h)}</span> : null);
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-display text-xl font-extrabold text-navy"><span className="grid h-8 w-8 place-items-center rounded-lg bg-navy text-marigold">C</span>CampusKart</Link>
        <SearchBox className="mx-auto hidden max-w-sm flex-1 md:block" />
        <nav className="ml-auto hidden items-center gap-0.5 lg:flex">
          {NAV.map(([h, l, I]) => <Link key={h} href={h} title={l} aria-label={l} className={`relative flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium transition hover:bg-slate-200/60 ${on(h) ? "bg-navy !text-white" : "text-slate-600"}`}>
            <I className="h-4 w-4" />{["/", "/browse", "/wanted"].includes(h) && l}<Badge h={h} /></Link>)}
        </nav>
        <Link href="/sell" className="btn-accent ml-auto lg:ml-2"><Plus className="h-4 w-4" /><span className="hidden sm:inline">Sell an Item</span></Link>
        <button onClick={logout} title={`Log out ${name}`} aria-label="Log out" className="hidden rounded-full p-2 text-slate-500 hover:bg-slate-200/60 lg:block"><LogOut className="h-4 w-4" /></button>
        <button className="lg:hidden" aria-label="Menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </div>
      <div className="px-4 pb-3 md:hidden"><SearchBox /></div>
      {open && <div className="grid grid-cols-2 gap-1 border-t bg-white p-3 lg:hidden">
        {NAV.map(([h, l, I]) => <Link key={h} href={h} onClick={() => setOpen(false)} className={`relative flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium ${on(h) ? "bg-navy text-white" : "hover:bg-slate-100"}`}><I className="h-4 w-4" />{l}<Badge h={h} /></Link>)}<button onClick={logout} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-slate-100"><LogOut className="h-4 w-4" />Log out{name && <span className="text-slate-400"> ({name})</span>}</button></div>}
    </header>);
}
