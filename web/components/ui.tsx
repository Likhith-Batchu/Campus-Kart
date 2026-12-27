"use client";
import Link from "next/link";
import { useEffect, useState, type ComponentType, type ReactNode } from "react";
import { catOf } from "@/lib/catalog";
export function Placeholder({ cat, className = "" }: { cat: string; className?: string }) {
  const I = catOf(cat).icon;
  return <div className={`grid place-items-center bg-gradient-to-br from-navy to-navy-700 text-marigold ${className}`}><I className="h-10 w-10" /></div>;
}
export const Skel = ({ className = "" }: { className?: string }) => <div className={`animate-pulse rounded-2xl bg-slate-200/70 ${className}`} />;
export const GridSkeleton = ({ n = 8 }: { n?: number }) => <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{Array.from({ length: n }, (_, i) => <Skel key={i} className="h-64" />)}</div>;
export const Page = ({ children }: { children: ReactNode }) => <main className="mx-auto min-h-[70vh] max-w-7xl px-4 py-6">{children}</main>;
export const Grid = ({ children }: { children: ReactNode }) => <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{children}</div>;
export function Empty({ icon: I, title, text, href, cta }: { icon: ComponentType<{ className?: string }>; title: string; text: string; href?: string; cta?: string }) {
  return <div className="mx-auto max-w-sm py-16 text-center"><div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-navy/5 text-navy"><I className="h-7 w-7" /></div>
    <h2 className="text-lg font-bold">{title}</h2><p className="mt-1 text-sm text-slate-500">{text}</p>{href && <Link href={href} className="btn-primary mt-5">{cta}</Link>}</div>;
}
export function SectionHead({ title, href, link }: { title: string; href?: string; link?: string }) {
  return <div className="mb-4 flex items-end justify-between"><h2 className="text-2xl font-bold">{title}</h2>{href && <Link href={href} className="text-sm font-semibold text-navy hover:underline">{link}</Link>}</div>;
}
export function Toaster() {
  const [t, setT] = useState<{ msg: string; kind: string } | null>(null);
  useEffect(() => { let h: ReturnType<typeof setTimeout>; const f = (e: Event) => { setT((e as CustomEvent).detail); clearTimeout(h); h = setTimeout(() => setT(null), 3000); };
    window.addEventListener("ck-toast", f); return () => window.removeEventListener("ck-toast", f); }, []);
  return t ? <div role="status" className={`fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full px-5 py-2.5 text-sm font-medium text-white shadow-lg ${t.kind === "err" ? "bg-red-600" : "bg-navy"}`}>{t.msg}</div> : null;
}
