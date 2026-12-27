"use client";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, BadgeCheck, Ban, Flag, MessageCircle, Send } from "lucide-react";
import { api, currentUserId } from "@/lib/data-service";
import { toast, useAsync } from "@/lib/hooks";
import { ago, inr, stamp } from "@/lib/catalog";
import { Empty, Page, Skel } from "@/components/ui";
function Messages() {
  const cid = useSearchParams().get("c"); const { data, loading, reload } = useAsync(() => api.convos(), []);
  const [text, setText] = useState(""); const end = useRef<HTMLDivElement>(null); const cur = data?.find((c) => c.id === cid);
  useEffect(() => { if (cur?.unread) api.markRead(cur.id).then(reload); }, [cur?.id, cur?.unread]); // eslint-disable-line
  useEffect(() => { end.current?.scrollIntoView(); }, [cur?.messages.length]);
  const send = async (e: FormEvent) => { e.preventDefault(); if (!cur) return; try { await api.send(cur.id, text); setText(""); reload(); } catch (x) { toast((x as Error).message, "err"); } };
  if (loading) return <Page><Skel className="h-[70vh]" /></Page>;
  if (!data?.length) return <Page><Empty icon={MessageCircle} title="No conversations yet" text="Open a listing and tap Message seller to start chatting." href="/browse" cta="Browse listings" /></Page>;
  return (<Page><div className="card grid h-[75vh] overflow-hidden md:grid-cols-[320px_1fr]">
    <ul className={`divide-y overflow-y-auto ${cur ? "hidden md:block" : ""}`}>{data.map((c) => { const last = c.messages.at(-1)!; return <li key={c.id}>
      <Link href={`/messages?c=${c.id}`} className={`flex gap-3 p-3.5 hover:bg-slate-50 ${c.id === cid ? "bg-navy/5" : ""}`}>
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-navy font-bold text-white">{c.other.name[0]}</span>
        <span className="min-w-0 flex-1"><span className="flex justify-between"><b className="text-sm">{c.other.name}</b><span className="text-xs text-slate-400">{ago(last.createdAt)}</span></span>
          <span className="block truncate text-xs text-slate-500">{c.listing.title}</span><span className={`block truncate text-sm ${c.unread ? "font-semibold" : "text-slate-500"}`}>{last.text}</span></span>
        {c.unread > 0 && <span className="self-center rounded-full bg-marigold px-2 text-xs font-bold text-navy">{c.unread}</span>}</Link></li>; })}</ul>
    <section className={`flex min-h-0 flex-col border-l ${cur ? "" : "hidden md:flex"}`}>{!cur ? <p className="m-auto text-sm text-slate-500">Select a conversation</p> : <>
      <header className="flex items-center gap-3 border-b p-3"><Link href="/messages" aria-label="Back" className="md:hidden"><ArrowLeft /></Link>
        <div className="flex-1"><p className="flex items-center gap-1 font-semibold">{cur.other.name}<BadgeCheck className="h-4 w-4 text-emerald-600" /></p>
          <Link href={`/product/${cur.listing.id}`} className="text-xs text-navy hover:underline">{cur.listing.title}, {inr(cur.listing.price)}</Link></div>
        <button aria-label="Report user" title="Report user" onClick={() => toast("Report sent")} className="p-2 text-slate-500 hover:text-red-600"><Flag className="h-4 w-4" /></button>
        <button aria-label="Block user" title="Block user" onClick={() => confirm(`Block ${cur.other.name}?`) && toast("User blocked")} className="p-2 text-slate-500 hover:text-red-600"><Ban className="h-4 w-4" /></button></header>
      <div className="flex-1 space-y-2 overflow-y-auto bg-paper p-4">{cur.messages.map((m) => { const me = m.senderId === currentUserId; return <div key={m.id} className={`flex ${me ? "justify-end" : ""}`}>
        <div className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm ${me ? "bg-navy text-white" : "bg-white shadow-sm"}`}>{m.text}<p className={`mt-0.5 text-[10px] ${me ? "text-white/60" : "text-slate-400"}`}>{stamp(m.createdAt)}</p></div></div>; })}<div ref={end} /></div>
      <form onSubmit={send} className="flex gap-2 border-t p-3"><input aria-label="Message" className="input" placeholder="Write a message" value={text} onChange={(e) => setText(e.target.value)} /><button className="btn-primary" aria-label="Send"><Send className="h-4 w-4" /></button></form></>}</section>
  </div></Page>);
}
export default function Wrapped() { return <Suspense><Messages /></Suspense>; }
