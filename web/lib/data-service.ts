import { collection, deleteDoc, deleteField, doc, getDoc, getDocs, increment, limit, orderBy, query, serverTimestamp, setDoc, Timestamp, updateDoc, where, writeBatch, type DocumentData } from "firebase/firestore";
import { auth } from "./firebase-auth";
import { db } from "./firestore";
import { deleteImages, uploadImages } from "./storage";
import { inr } from "./catalog";
import type { ConvoView, Listing, ListingInput, ListingQuery, ListingView, Notif, PricePoint, Seller, Status, WantedInput, WantedView } from "./types";
// Firestore implementation. Method signatures match the old mock so the UI is unchanged.
// Spark-plan design: no Cloud Functions. Price history, favourite counters and notifications are written client-side but constrained by firestore.rules.
export let currentUserId = "";
const uid = () => { const u = auth().currentUser; if (!u) throw new Error("Please log in."); return u.uid; };
const col = (p: string) => collection(db(), p); const ref = (p: string) => doc(db(), p);
const iso = (t?: Timestamp | null) => (t?.toDate ? t.toDate().toISOString() : new Date().toISOString());
const clean = <T extends object>(o: T) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
const newest = (a: { createdAt: string }, b: { createdAt: string }) => +new Date(b.createdAt) - +new Date(a.createdAt);
const fail = (m: string) => Promise.reject(new Error(m));
let favs = new Set<string>(); const profiles = new Map<string, Seller>();
async function seller(id: string): Promise<Seller> {
  const c = profiles.get(id); if (c) return c;
  const d = (await getDoc(ref(`publicProfiles/${id}`))).data();
  const v: Seller = { id, name: d ? `${d.firstName} ${d.lastName}` : "VIT student", branch: "VIT Chennai", phone: d?.phoneNumber ?? "", phoneVisible: !!d?.phoneVisible, verified: true };
  profiles.set(id, v); return v;
}
const toListing = (id: string, d: DocumentData): Listing => ({ id, sellerId: d.sellerId, title: d.title, description: d.description, category: d.category, price: d.price, prevPrice: d.prevPrice,
  negotiable: d.negotiable, condition: d.condition, imageUrls: d.imageUrls ?? [], campusLocation: d.campusLocation, status: d.status, favouriteCount: d.favouriteCount ?? 0, createdAt: iso(d.createdAt) });
const view = async (l: Listing): Promise<ListingView> => ({ ...l, seller: await seller(l.sellerId), fav: favs.has(l.id) });
const matches = (l: Listing, q: ListingQuery) => { const t = (q.q ?? "").toLowerCase().trim();
  return (!q.category || l.category === q.category) && (!t || (l.title + " " + l.description).toLowerCase().includes(t)) && (q.min == null || l.price >= q.min) && (q.max == null || l.price <= q.max)
    && (!q.conditions?.length || q.conditions.includes(l.condition)) && (!q.negotiable || q.negotiable === "all" || l.negotiable === (q.negotiable === "yes")); };
// A price-drop notification per favouriter. ID = historyId_userId makes retries idempotent; rules verify the drop and the favourite.
async function notifyDrop(id: string, title: string, hid: string, o: number, n: number, by: string) {
  if (n >= o) return;
  try {
    const pct = Math.round(((o - n) / o) * 1000) / 10;
    const targets = (await getDocs(query(col("favourites"), where("listingId", "==", id)))).docs.map((d) => d.data().userId as string).filter((x) => x !== by);
    for (let i = 0; i < targets.length; i += 10) await Promise.all(targets.slice(i, i + 10).map((t) => setDoc(ref(`notifications/${hid}_${t}`), { userId: t, fromUserId: by, type: "price_drop", listingId: id, historyId: hid,
      text: `${title} dropped from ${inr(o)} to ${inr(n)} (${pct}% off)`, href: `/product/${id}`, oldPrice: o, newPrice: n, percentOff: pct, read: false, createdAt: serverTimestamp() }).catch(() => {})));
  } catch { /* best effort; the price change itself already succeeded */ }
}
export const api = {
  async init(u: string) { currentUserId = u; profiles.clear(); favs = new Set((await getDocs(query(col("favourites"), where("userId", "==", u)))).docs.map((d) => d.data().listingId)); },
  reset() { currentUserId = ""; favs = new Set(); profiles.clear(); },
  async profile(): Promise<Seller> { const u = uid(); const d = (await getDoc(ref(`users/${u}`))).data();
    return { id: u, name: `${d?.firstName} ${d?.lastName}`, branch: "VIT Chennai", phone: d?.phoneNumber ?? "", phoneVisible: !!d?.phoneVisible, verified: true }; },
  async updateContact(p: { phone?: string; visible?: boolean }) {
    const u = uid(); const d = (await getDoc(ref(`users/${u}`))).data()!; const phone = p.phone ?? d.phoneNumber, visible = p.visible ?? !!d.phoneVisible;
    const b = writeBatch(db()); b.update(ref(`users/${u}`), { phoneNumber: phone, phoneVisible: visible, updatedAt: serverTimestamp() });
    b.set(ref(`publicProfiles/${u}`), { firstName: d.firstName, lastName: d.lastName, phoneVisible: visible, phoneNumber: visible ? phone : null, verified: true });
    await b.commit(); profiles.delete(u); return true; },
  setPhoneVisible(v: boolean) { return api.updateContact({ visible: v }); },
  setPhone(phone: string) { return api.updateContact({ phone }); },
  async counts() { const u = uid();
    const [c, n] = await Promise.all([getDocs(query(col("conversations"), where("participants", "array-contains", u))), getDocs(query(col("notifications"), where("userId", "==", u), where("read", "==", false)))]);
    return { msgs: c.docs.reduce((a, d) => a + (d.data().unread?.[u] ?? 0), 0), notifs: n.size }; },
  // Search is client-side over active listings (Firestore has no full-text search). Fine for one campus; move to Algolia/Typesense if it outgrows ~300 active listings.
  async listings(q: ListingQuery = {}) {
    const s = await getDocs(query(col("listings"), where("status", "==", q.status ?? "active"), limit(300)));
    const r = s.docs.map((d) => toListing(d.id, d.data())).filter((l) => matches(l, q));
    r.sort(q.sort === "low" ? (a, b) => a.price - b.price : q.sort === "high" ? (a, b) => b.price - a.price : newest); return Promise.all(r.map(view)); },
  async listing(id: string): Promise<ListingView> { try { const s = await getDoc(ref(`listings/${id}`)); if (s.exists()) return await view(toListing(s.id, s.data())); } catch { /* denied or missing */ } throw new Error("This listing no longer exists."); },
  async myListings() { const s = await getDocs(query(col("listings"), where("sellerId", "==", uid()))); return Promise.all(s.docs.map((d) => toListing(d.id, d.data())).sort(newest).map(view)); },
  async history(id: string): Promise<PricePoint[]> { const s = await getDocs(query(col(`listings/${id}/priceHistory`), orderBy("createdAt")));
    return s.docs.map((d) => ({ type: d.data().type, oldPrice: d.data().oldPrice, newPrice: d.data().newPrice, createdAt: iso(d.data().createdAt) })); },
  async favourites() { const ls = await Promise.all([...favs].map((id) => getDoc(ref(`listings/${id}`)).then((s) => (s.exists() ? toListing(s.id, s.data()) : null)).catch(() => null)));
    return Promise.all(ls.filter((l): l is Listing => !!l && l.status === "active").map(view)); },
  async toggleFav(id: string) { const u = uid(); const on = !favs.has(id); const b = writeBatch(db()); const f = ref(`favourites/${u}_${id}`);
    if (on) b.set(f, { userId: u, listingId: id, createdAt: serverTimestamp() }); else b.delete(f);
    b.update(ref(`listings/${id}`), { favouriteCount: increment(on ? 1 : -1) }); await b.commit(); if (on) favs.add(id); else favs.delete(id); return on; },
  async saveListing(v: ListingInput, id?: string, onProgress?: (p: number) => void) {
    const u = uid(); const lref = id ? ref(`listings/${id}`) : doc(col("listings")); const lid = lref.id;
    const old = id ? (await getDoc(lref)).data() : undefined; if (id && old?.sellerId !== u) return fail("You can only edit your own listings.");
    const imageUrls = await uploadImages("listings", u, v.imageUrls, onProgress);
    const base = { title: v.title.trim(), description: v.description.trim(), category: v.category, price: v.price, negotiable: v.negotiable, condition: v.condition, imageUrls, campusId: "vit-chennai" };
    const b = writeBatch(db());
    if (!old) {
      b.set(lref, { ...base, ...clean({ campusLocation: v.campusLocation }), sellerId: u, status: "active", favouriteCount: 0, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      b.set(ref(`listings/${lid}/priceHistory/initial`), { type: "initial", oldPrice: null, newPrice: v.price, createdAt: serverTimestamp() });
      await b.commit(); return lid;
    }
    const hid = doc(col(`listings/${lid}/priceHistory`)).id; const changed = v.price !== old.price;
    b.update(lref, { ...base, campusLocation: v.campusLocation ?? deleteField(), updatedAt: serverTimestamp(), ...(changed ? { prevPrice: old.price } : {}) });
    if (changed) b.set(ref(`listings/${lid}/priceHistory/${hid}`), { type: "change", oldPrice: old.price, newPrice: v.price, createdAt: serverTimestamp() });
    await b.commit();
    await deleteImages((old.imageUrls ?? []).filter((x: string) => !imageUrls.includes(x)));
    if (changed) await notifyDrop(lid, base.title, hid, old.price, v.price, u);
    return lid; },
  async setPrice(id: string, price: number) {
    if (!Number.isInteger(price) || price <= 0) return fail("Enter a valid price.");
    const u = uid(); const old = (await getDoc(ref(`listings/${id}`))).data(); if (old?.sellerId !== u) return fail("You can only edit your own listings.");
    if (old.price === price) return true; const hid = doc(col(`listings/${id}/priceHistory`)).id; const b = writeBatch(db());
    b.update(ref(`listings/${id}`), { price, prevPrice: old.price, updatedAt: serverTimestamp() });
    b.set(ref(`listings/${id}/priceHistory/${hid}`), { type: "change", oldPrice: old.price, newPrice: price, createdAt: serverTimestamp() });
    await b.commit(); await notifyDrop(id, old.title, hid, old.price, price, u); return true; },
  async setStatus(id: string, s: Status) { await updateDoc(ref(`listings/${id}`), { status: s, updatedAt: serverTimestamp() }); return true; },
  async removeListing(id: string) { const d = (await getDoc(ref(`listings/${id}`))).data(); await deleteDoc(ref(`listings/${id}`)); await deleteImages(d?.imageUrls ?? []); return true; },
  // wanted
  async wanted(q: { category?: string; min?: number } = {}): Promise<WantedView[]> {
    const s = await getDocs(query(col("wanted"), where("status", "==", "active"), limit(200)));
    const rows = s.docs.filter((x) => { const w = x.data(); return w.expiresAt.toMillis() > Date.now() && (!q.category || w.category === q.category) && (q.min == null || w.maxBudget >= q.min); });
    const out = await Promise.all(rows.map(async (x): Promise<WantedView> => { const w = x.data();
      return { id: x.id, ownerId: w.ownerId, title: w.title, category: w.category, description: w.description, maxBudget: w.maxBudget, preferredCondition: w.preferredCondition, imageUrl: w.imageUrl,
        status: w.status, expiresAt: iso(w.expiresAt), createdAt: iso(w.createdAt), responses: [], owner: await seller(w.ownerId) }; }));
    return out.sort(newest); },
  async getWanted(id: string): Promise<WantedView> {
    let d: DocumentData | undefined; try { d = (await getDoc(ref(`wanted/${id}`))).data(); } catch { /* denied */ } if (!d) throw new Error("This request no longer exists.");
    const u = uid(); const c = col(`wanted/${id}/responses`);
    const rs = (await getDocs(d.ownerId === u ? c : query(c, where("responderId", "==", u)))).docs.map((x) => ({ listingId: x.data().listingId, responderId: x.data().responderId, createdAt: iso(x.data().createdAt) }));
    return { id, ownerId: d.ownerId, title: d.title, category: d.category, description: d.description, maxBudget: d.maxBudget, preferredCondition: d.preferredCondition, imageUrl: d.imageUrl,
      status: d.status, expiresAt: iso(d.expiresAt), createdAt: iso(d.createdAt), responses: rs, owner: await seller(d.ownerId) }; },
  async createWanted(v: WantedInput) {
    const u = uid(); const r = doc(col("wanted")); const [imageUrl] = v.imageUrl ? await uploadImages("wanted", u, [v.imageUrl]) : [undefined];
    await setDoc(r, { ...clean({ preferredCondition: v.preferredCondition, imageUrl }), ownerId: u, campusId: "vit-chennai", title: v.title.trim(), category: v.category, description: v.description.trim(), maxBudget: v.maxBudget,
      status: "active", expiresAt: Timestamp.fromDate(new Date(v.expiresAt)), createdAt: serverTimestamp(), updatedAt: serverTimestamp() }); return r.id; },
  async setWantedStatus(id: string, s: "closed" | "fulfilled") { await updateDoc(ref(`wanted/${id}`), { status: s, updatedAt: serverTimestamp() }); return true; },
  async respond(wid: string, lid: string) {
    const u = uid(); const w = (await getDoc(ref(`wanted/${wid}`))).data(); const l = (await getDoc(ref(`listings/${lid}`))).data();
    if (!w || w.status !== "active") return fail("This request is no longer active.");
    if (w.ownerId === u) return fail("You cannot respond to your own request.");
    if (!l || l.sellerId !== u || l.status !== "active") return fail("Respond with one of your own active listings.");
    if ((await getDoc(ref(`wanted/${wid}/responses/${lid}`))).exists()) return fail("You already responded with this listing.");
    const b = writeBatch(db()); b.set(ref(`wanted/${wid}/responses/${lid}`), { responderId: u, listingId: lid, listingTitle: l.title, price: l.price, createdAt: serverTimestamp() });
    b.set(ref(`notifications/wr_${wid}_${lid}`), { userId: w.ownerId, fromUserId: u, type: "wanted_response", wantedId: wid, listingId: lid, text: `${(await seller(u)).name} responded to your request for ${w.title}`,
      href: `/wanted/${wid}`, read: false, createdAt: serverTimestamp() }); await b.commit(); return true; },
  // messages
  async convos(): Promise<ConvoView[]> {
    const u = uid(); const s = await getDocs(query(col("conversations"), where("participants", "array-contains", u)));
    const out = await Promise.all(s.docs.map(async (d) => { const c = d.data(); const otherId = c.participants.find((p: string) => p !== u) as string;
      const ms = await getDocs(query(col(`conversations/${d.id}/messages`), orderBy("createdAt"), limit(200)));
      const l = await getDoc(ref(`listings/${c.listingId}`)).then((x) => (x.exists() ? toListing(x.id, x.data()) : null)).catch(() => null);
      const listing = l ? await view(l) : ({ id: c.listingId, title: c.listingTitle, price: c.listingPrice } as ListingView);
      return { id: d.id, listingId: c.listingId, otherId, unread: c.unread?.[u] ?? 0, other: await seller(otherId), listing,
        messages: ms.docs.map((m) => ({ id: m.id, senderId: m.data().senderId, text: m.data().text, createdAt: iso(m.data().createdAt) })) }; }));
    return out.filter((c) => c.messages.length).sort((a, b) => newest(a.messages.at(-1)!, b.messages.at(-1)!)); },
  async startConversation(lid: string) {
    const u = uid(); const l = (await getDoc(ref(`listings/${lid}`))).data(); if (!l || l.status !== "active") return fail("Listing unavailable.");
    if (l.sellerId === u) return fail("You cannot message yourself.");
    const id = `${lid}_${u}`; if ((await getDoc(ref(`conversations/${id}`))).exists()) return id;
    const text = `Hi, is "${l.title}" still available?`; const b = writeBatch(db());
    b.set(ref(`conversations/${id}`), { listingId: lid, listingTitle: l.title, listingPrice: l.price, buyerId: u, sellerId: l.sellerId, participants: [u, l.sellerId], unread: { [u]: 0, [l.sellerId]: 1 },
      lastMessage: text, lastMessageAt: serverTimestamp(), createdAt: serverTimestamp() });
    b.set(doc(col(`conversations/${id}/messages`)), { senderId: u, text, createdAt: serverTimestamp() });
    try { await b.commit(); } catch { return fail("You cannot message this seller."); } return id; },
  async send(cid: string, text: string) {
    const u = uid(); const t = text.trim(); if (!t) return fail("Write a message first.");
    const c = (await getDoc(ref(`conversations/${cid}`))).data(); const other = c?.participants.find((p: string) => p !== u); if (!other) return fail("Conversation not found.");
    const b = writeBatch(db()); b.set(doc(col(`conversations/${cid}/messages`)), { senderId: u, text: t, createdAt: serverTimestamp() });
    b.update(ref(`conversations/${cid}`), { lastMessage: t.slice(0, 100), lastMessageAt: serverTimestamp(), [`unread.${other}`]: increment(1) });
    try { await b.commit(); } catch { return fail("Message not sent. You may not be able to message this user."); } return true; },
  async markRead(cid: string) { await updateDoc(ref(`conversations/${cid}`), { [`unread.${uid()}`]: 0 }); return true; },
  // notifications
  async notifications(): Promise<Notif[]> { const s = await getDocs(query(col("notifications"), where("userId", "==", uid())));
    return s.docs.map((d) => ({ id: d.id, type: d.data().type, text: d.data().text, href: d.data().href, read: d.data().read, createdAt: iso(d.data().createdAt) })).sort(newest); },
  async readNotif(id: string) { await updateDoc(ref(`notifications/${id}`), { read: true }).catch(() => {}); return true; },
  async readAll() { const s = await getDocs(query(col("notifications"), where("userId", "==", uid()), where("read", "==", false))); const b = writeBatch(db());
    s.docs.forEach((d) => b.update(d.ref, { read: true })); await b.commit(); return true; },
};
