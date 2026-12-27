"use client";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { inr } from "@/lib/catalog";
import type { PricePoint } from "@/lib/types";
export function PriceChart({ data }: { data: PricePoint[] }) {
  const rows = data.map((p) => ({ d: new Date(p.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" }), price: p.newPrice }));
  return <div className="h-52 w-full"><ResponsiveContainer><LineChart data={rows} margin={{ left: 0, right: 14, top: 8 }}>
    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" /><XAxis dataKey="d" fontSize={11} /><YAxis fontSize={11} width={52} domain={["dataMin - 100", "dataMax + 100"]} tickFormatter={(v) => "₹" + v} />
    <Tooltip formatter={(v) => inr(Number(v))} /><Line type="stepAfter" dataKey="price" stroke="#0B1F4B" strokeWidth={2.5} dot={{ r: 4, fill: "#FFB627", stroke: "#0B1F4B" }} /></LineChart></ResponsiveContainer></div>;
}
