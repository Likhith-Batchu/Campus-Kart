"use client";
import { Heart } from "lucide-react";
import { api } from "@/lib/data-service";
import { useAsync } from "@/lib/hooks";
import { ProductCard } from "@/components/ProductCard";
import { Empty, Grid, GridSkeleton, Page } from "@/components/ui";
export default function Favourites() {
  const { data, loading, reload } = useAsync(() => api.favourites(), []);
  return <Page><h1 className="mb-1 text-3xl font-bold">Favourites</h1><p className="mb-5 text-sm text-slate-500">Items with a price drop show the old price and the percentage off.</p>
    {loading ? <GridSkeleton n={4} /> : data?.length ? <Grid>{data.map((l) => <ProductCard key={l.id} l={l} onFav={reload} />)}</Grid> : <Empty icon={Heart} title="No favourites yet" text="Tap the heart on any listing and we will tell you when its price drops." href="/browse" cta="Browse listings" />}</Page>;
}
