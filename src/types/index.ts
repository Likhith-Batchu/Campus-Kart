import type { Timestamp } from "firebase/firestore";
export type Status = "active" | "sold" | "inactive";
export interface Listing { id: string; sellerId: string; title: string; description: string; category: string; price: number;
  negotiable: boolean; condition: string; imageUrls: string[]; campusLocation?: string; status: Status; favouriteCount?: number;
  createdAt: Timestamp; updatedAt: Timestamp; }
export interface PriceHistoryEntry { id: string; type: "initial" | "change"; oldPrice: number | null; newPrice: number; createdAt: Timestamp; }
export interface AppNotification { id: string; userId: string; type: "price_drop" | "wanted_response"; listingId: string; title: string;
  oldPrice?: number; newPrice?: number; percentOff?: number; price?: number; read: boolean; createdAt: Timestamp; }
export interface Conversation { id: string; listingId: string; listingTitle: string; buyerId: string; sellerId: string;
  participants: [string, string]; unread: Record<string, number>; lastMessage: string | null; lastMessageAt: Timestamp; }
export interface Message { id: string; senderId: string; text: string; createdAt: Timestamp; }
export interface WantedRequest { id: string; ownerId: string; title: string; category: string; description: string; maxBudget: number;
  preferredCondition?: string; imageUrl?: string; status: "active" | "closed" | "fulfilled" | "expired"; expiresAt: Timestamp; }
