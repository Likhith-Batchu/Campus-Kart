"use client";
import Link from "next/link";
import { Bell, MessageCircle, Megaphone, TrendingDown } from "lucide-react";
import { api } from "@/lib/data-service";
import { useAsync } from "@/lib/hooks";
import { ago } from "@/lib/catalog";
import { Empty, Page, Skel } from "@/components/ui";
const ICON = { price_drop: TrendingDown, message: MessageCircle, wanted_response: Megaphone };
export default function Notifications() {
  const { data, loading, reload } = useAsync(() => api.notifications(), []);
  return <Page><div className="mb-5 flex items-center justify-between"><h1 className="text-3xl font-bold">Notifications</h1>
    <button className="btn-ghost" disabled={!data?.some((n) => !n.read)} onClick={async () => { await api.readAll(); reload(); }}>Mark all as read</button></div>
    {loading ? <Skel className="h-40" /> : data?.length ? <ul className="mx-auto max-w-2xl space-y-2">{data.map((n) => { const I = ICON[n.type]; return <li key={n.id}>
      <Link href={n.href} onClick={() => api.readNotif(n.id)} className={`card flex items-start gap-3 p-4 ${n.read ? "" : "border-l-4 !border-l-marigold"}`}>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy/5 text-navy"><I className="h-4 w-4" /></span>
        <span className="flex-1"><span className={`block text-sm ${n.read ? "text-slate-600" : "font-semibold"}`}>{n.text}</span><span className="text-xs text-slate-500">{ago(n.createdAt)}</span></span></Link></li>; })}</ul>
      : <Empty icon={Bell} title="You are all caught up" text="Price drops on favourites, new messages and responses to your requests appear here." />}</Page>;
}
