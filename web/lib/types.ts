export type Status = "active" | "sold" | "inactive";
export interface Seller { id: string; name: string; branch: string; phone: string; phoneVisible: boolean; verified: boolean }
export interface Listing { id: string; sellerId: string; title: string; description: string; category: string; price: number; prevPrice?: number;
  negotiable: boolean; condition: string; imageUrls: string[]; campusLocation?: string; status: Status; favouriteCount: number; createdAt: string }
export type ListingView = Listing & { seller: Seller; fav: boolean };
export type ListingInput = Omit<Listing, "id" | "sellerId" | "status" | "favouriteCount" | "createdAt" | "prevPrice">;
export interface PricePoint { type: "initial" | "change"; oldPrice: number | null; newPrice: number; createdAt: string }
export interface ListingQuery { q?: string; category?: string; min?: number; max?: number; conditions?: string[]; negotiable?: "all" | "yes" | "no"; sort?: "new" | "low" | "high"; status?: Status }
export interface Wanted { id: string; ownerId: string; title: string; category: string; description: string; maxBudget: number; preferredCondition?: string;
  imageUrl?: string; status: "active" | "closed" | "fulfilled" | "expired"; expiresAt: string; createdAt: string;
  responses: { listingId: string; responderId: string; createdAt: string }[] }
export type WantedView = Wanted & { owner: Seller };
export type WantedInput = Pick<Wanted, "title" | "category" | "description" | "maxBudget" | "preferredCondition" | "imageUrl" | "expiresAt">;
export interface Message { id: string; senderId: string; text: string; createdAt: string }
export interface Convo { id: string; listingId: string; otherId: string; unread: number; messages: Message[] }
export type ConvoView = Convo & { other: Seller; listing: ListingView };
export interface Notif { id: string; type: "price_drop" | "message" | "wanted_response"; text: string; href: string; read: boolean; createdAt: string }
