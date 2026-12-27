"use client";
import { useParams } from "next/navigation";
import { SearchX } from "lucide-react";
import { api } from "@/lib/data-service";
import { useAsync } from "@/lib/hooks";
import { ListingForm } from "@/components/ListingForm";
import { Empty, Page, Skel } from "@/components/ui";
export default function EditListing() {
  const { id } = useParams<{ id: string }>(); const { data, loading, error } = useAsync(() => api.listing(id), [id]);
  return <Page><h1 className="mx-auto mb-5 max-w-2xl text-3xl font-bold">Edit listing</h1>
    {loading ? <Skel className="mx-auto h-96 max-w-2xl" /> : data ? <ListingForm initial={data} /> : <Empty icon={SearchX} title="Listing not found" text={error} href="/dashboard" cta="Back to My Listings" />}</Page>;
}
