import type { ReactNode } from "react";
export function AuthCard({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) {
  return <main className="mx-auto grid min-h-[75vh] max-w-md place-items-center px-4 py-10"><div className="card w-full space-y-5 p-7">
    <div><p className="font-display text-sm font-extrabold text-navy">CampusKart</p><h1 className="mt-2 text-2xl font-extrabold">{title}</h1>{sub && <p className="mt-1 text-sm text-slate-500">{sub}</p>}</div>{children}</div></main>;
}
