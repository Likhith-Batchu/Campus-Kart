import { initializeApp } from "firebase-admin/app";
import { getFirestore, FieldValue, Timestamp } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";
import { onCall, HttpsError, CallableRequest } from "firebase-functions/v2/https";
import { onDocumentCreated, onDocumentDeleted, onDocumentUpdated, onDocumentWritten } from "firebase-functions/v2/firestore";
import { onSchedule } from "firebase-functions/v2/scheduler";
import { defineSecret } from "firebase-functions/params";
import { createHmac, randomInt, timingSafeEqual } from "crypto";

initializeApp();
const db = getFirestore();
const OTP_SECRET = defineSecret("OTP_SECRET");
const RESEND_KEY = defineSecret("RESEND_API_KEY");
const region = "asia-south1"; // must match your Firestore location
const call = { region, secrets: [OTP_SECRET, RESEND_KEY] };

// Accepts firstname.lastname@vitstudent.ac.in (optional trailing digits, as real VIT IDs often have them)
const EMAIL_RE = /^[a-z]+\.[a-z]+\d{0,4}@vitstudent\.ac\.in$/;
const OTP_TTL = 5 * 60_000, COOLDOWN = 60_000, MAX_ATTEMPTS = 5, MAX_SENDS_PER_HOUR = 5;

const hmac = (uid: string, code: string) => createHmac("sha256", OTP_SECRET.value()).update(`${uid}:${code}`).digest("hex");
const verifiedUid = (r: CallableRequest) => {
  const t = r.auth?.token;
  if (!t?.verified || t.suspended) throw new HttpsError("unauthenticated", "Verified login required.");
  return r.auth!.uid;
};
const isBlocked = async (a: string, b: string) =>
  (await db.getAll(db.doc(`blocks/${a}_${b}`), db.doc(`blocks/${b}_${a}`))).some((s) => s.exists);
async function fanOut(docs: [string, object][]) {
  for (let i = 0; i < docs.length; i += 400) {
    const b = db.batch();
    docs.slice(i, i + 400).forEach(([p, d]) => b.set(db.doc(p), d, { merge: true }));
    await b.commit();
  }
}

/* ---------- AUTH: email OTP (hashed, 5-min expiry, cooldown, attempt + hourly limits) ---------- */
async function sendOtp(uid: string, email: string) {
  const code = String(randomInt(100000, 1000000));
  const ref = db.doc(`otpRequests/${uid}`);
  await db.runTransaction(async (tx) => {
    const d = (await tx.get(ref)).data(), now = Date.now();
    if (d && now - d.lastSentAt < COOLDOWN) throw new HttpsError("resource-exhausted", "Please wait before requesting a new code.");
    const recent: number[] = (d?.sends ?? []).filter((t: number) => now - t < 3_600_000);
    if (recent.length >= MAX_SENDS_PER_HOUR) throw new HttpsError("resource-exhausted", "Too many codes requested. Try later.");
    tx.set(ref, { hash: hmac(uid, code), expiresAt: now + OTP_TTL, attempts: 0, lastSentAt: now, sends: [...recent, now] });
  });
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_KEY.value()}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.MAIL_FROM ?? "CampusKart <no-reply@yourdomain.com>",
      to: email, subject: "Your CampusKart verification code",
      html: `<p>Your code is <b style="font-size:22px">${code}</b>. It expires in 5 minutes.</p>`,
    }),
  });
  if (!res.ok) throw new HttpsError("internal", "Could not send verification email.");
}

export const registerStart = onCall(call, async (req) => {
  const { firstName, lastName, email, password, phone } = req.data ?? {};
  const e = String(email ?? "").trim().toLowerCase();
  if (!EMAIL_RE.test(e)) throw new HttpsError("invalid-argument", "Use your firstname.lastname@vitstudent.ac.in email.");
  if (![firstName, lastName].every((s) => typeof s === "string" && s.trim().length > 0 && s.length <= 40)) throw new HttpsError("invalid-argument", "Name required.");
  if (typeof password !== "string" || password.length < 8) throw new HttpsError("invalid-argument", "Password must be 8+ characters.");
  if (!/^[6-9]\d{9}$/.test(String(phone ?? ""))) throw new HttpsError("invalid-argument", "Enter a valid 10-digit phone number.");
  let user;
  try {
    user = await getAuth().createUser({ email: e, password, displayName: `${firstName} ${lastName}`, emailVerified: false });
  } catch (err: any) {
    if (err.code !== "auth/email-already-exists") throw new HttpsError("internal", "Signup failed.");
    user = await getAuth().getUserByEmail(e);
    if (user.customClaims?.verified) throw new HttpsError("already-exists", "Account exists. Please log in.");
    await getAuth().updateUser(user.uid, { password }); // unverified: only the inbox owner can finish
  }
  await db.doc(`pendingSignups/${user.uid}`).set({ firstName: firstName.trim(), lastName: lastName.trim(), phone, email: e });
  await sendOtp(user.uid, e);
  return { uid: user.uid };
});

export const resendOtp = onCall(call, async (req) => {
  const uid = String(req.data?.uid ?? "");
  const p = (await db.doc(`pendingSignups/${uid}`).get()).data();
  if (!p) throw new HttpsError("not-found", "No pending signup.");
  await sendOtp(uid, p.email);
  return { ok: true };
});

export const verifyOtp = onCall(call, async (req) => {
  const { uid, code } = req.data ?? {};
  if (typeof uid !== "string" || !/^\d{6}$/.test(String(code))) throw new HttpsError("invalid-argument", "Enter the 6-digit code.");
  const ref = db.doc(`otpRequests/${uid}`);
  const result = await db.runTransaction(async (tx) => { // return (don't throw) so attempt counts persist
    const d = (await tx.get(ref)).data();
    if (!d || Date.now() > d.expiresAt) return "expired";
    if (d.attempts >= MAX_ATTEMPTS) return "locked";
    const a = Buffer.from(d.hash), b = Buffer.from(hmac(uid, String(code)));
    if (a.length !== b.length || !timingSafeEqual(a, b)) { tx.update(ref, { attempts: FieldValue.increment(1) }); return "bad"; }
    tx.delete(ref);
    return "ok";
  });
  if (result === "expired") throw new HttpsError("deadline-exceeded", "Code expired. Request a new one.");
  if (result === "locked") throw new HttpsError("resource-exhausted", "Too many attempts. Request a new code.");
  if (result === "bad") throw new HttpsError("permission-denied", "Incorrect code.");
  const p = (await db.doc(`pendingSignups/${uid}`).get()).data();
  if (!p) throw new HttpsError("not-found", "No pending signup.");
  await getAuth().setCustomUserClaims(uid, { verified: true });
  await getAuth().updateUser(uid, { emailVerified: true });
  await db.doc(`users/${uid}`).set({
    uid, firstName: p.firstName, lastName: p.lastName, email: p.email, phoneNumber: p.phone,
    phoneVisible: false, profileImage: null, verified: true, createdAt: FieldValue.serverTimestamp(),
  });
  await db.doc(`pendingSignups/${uid}`).delete();
  return { token: await getAuth().createCustomToken(uid, { verified: true }) };
});

export const suspendUser = onCall({ region }, async (req) => {
  if (!req.auth?.token.admin) throw new HttpsError("permission-denied", "Admins only.");
  const { uid, suspended } = req.data ?? {};
  await getAuth().setCustomUserClaims(uid, { verified: true, suspended: !!suspended });
  await getAuth().updateUser(uid, { disabled: !!suspended });
  if (suspended) await getAuth().revokeRefreshTokens(uid);
  return { ok: true };
});

// Public profile mirror: phone appears only if the owner enabled visibility. Email never copied.
export const syncPublicProfile = onDocumentWritten({ document: "users/{uid}", region }, async (e) => {
  const u = e.data?.after.data(), ref = db.doc(`publicProfiles/${e.params.uid}`);
  if (!u) return void (await ref.delete());
  await ref.set({
    firstName: u.firstName, lastName: u.lastName, profileImage: u.profileImage ?? null, verified: true,
    phoneVisible: !!u.phoneVisible, phoneNumber: u.phoneVisible ? u.phoneNumber : null,
  });
});

/* ---------- C. PRICE HISTORY (server-written only) + A. PRICE-DROP NOTIFICATIONS ---------- */
export const onListingCreated = onDocumentCreated({ document: "listings/{id}", region }, async (e) => {
  const d = e.data!.data();
  await db.doc(`listings/${e.params.id}/priceHistory/initial`).set({
    type: "initial", oldPrice: null, newPrice: d.price, createdAt: FieldValue.serverTimestamp(),
  });
});

export const onListingUpdated = onDocumentUpdated({ document: "listings/{id}", region }, async (e) => {
  const b = e.data!.before.data(), a = e.data!.after.data(), id = e.params.id;
  if (b.price === a.price) return;
  // Doc ID = event ID, so retries cannot create duplicate history entries.
  await db.doc(`listings/${id}/priceHistory/${e.id}`).set({
    type: "change", oldPrice: b.price, newPrice: a.price, createdAt: FieldValue.serverTimestamp(),
  });
  if (a.price >= b.price) return;
  const percentOff = Math.round(((b.price - a.price) / b.price) * 1000) / 10;
  const favs = await db.collection("favourites").where("listingId", "==", id).get();
  await fanOut(
    favs.docs.filter((f) => f.data().userId !== a.sellerId).map((f) => [
      `notifications/${e.id}_${f.data().userId}`, // deterministic ID => no duplicates per price update
      { userId: f.data().userId, type: "price_drop", listingId: id, title: a.title, oldPrice: b.price, newPrice: a.price,
        percentOff, read: false, createdAt: FieldValue.serverTimestamp() },
    ] as [string, object])
  );
});

const bump = (n: number) => async (e: any) =>
  void (await db.doc(`listings/${(e.data?.data() ?? {}).listingId}`).update({ favouriteCount: FieldValue.increment(n) }).catch(() => {}));
export const onFavouriteAdded = onDocumentCreated({ document: "favourites/{f}", region }, bump(1));
export const onFavouriteRemoved = onDocumentDeleted({ document: "favourites/{f}", region }, bump(-1));

/* ---------- B. MESSAGING ---------- */
export const createConversation = onCall({ region }, async (req) => {
  const uid = verifiedUid(req), listingId = String(req.data?.listingId ?? "");
  const l = (await db.doc(`listings/${listingId}`).get()).data();
  if (!l || l.status !== "active") throw new HttpsError("not-found", "Listing unavailable.");
  if (l.sellerId === uid) throw new HttpsError("failed-precondition", "You cannot message yourself.");
  if (await isBlocked(uid, l.sellerId)) throw new HttpsError("permission-denied", "Messaging unavailable.");
  const id = `${listingId}_${uid}`, ref = db.doc(`conversations/${id}`);
  if (!(await ref.get()).exists)
    await ref.set({ listingId, listingTitle: l.title, buyerId: uid, sellerId: l.sellerId, participants: [uid, l.sellerId],
      unread: { [uid]: 0, [l.sellerId]: 0 }, lastMessage: null, lastMessageAt: FieldValue.serverTimestamp(), createdAt: FieldValue.serverTimestamp() });
  return { conversationId: id };
});

export const onMessageCreated = onDocumentCreated({ document: "conversations/{cid}/messages/{mid}", region }, async (e) => {
  const m = e.data!.data(), ref = db.doc(`conversations/${e.params.cid}`);
  const c = (await ref.get()).data()!;
  const receiver = c.participants.find((p: string) => p !== m.senderId);
  await ref.update({ lastMessage: String(m.text).slice(0, 100), lastMessageAt: FieldValue.serverTimestamp(), [`unread.${receiver}`]: FieldValue.increment(1) });
});

export const markConversationRead = onCall({ region }, async (req) => {
  const uid = verifiedUid(req), ref = db.doc(`conversations/${String(req.data?.conversationId)}`);
  const c = (await ref.get()).data();
  if (!c?.participants.includes(uid)) throw new HttpsError("permission-denied", "Not a participant.");
  await ref.update({ [`unread.${uid}`]: 0 });
  return { ok: true };
});

/* ---------- D. WANTED ---------- */
export const respondToWanted = onCall({ region }, async (req) => {
  const uid = verifiedUid(req), { wantedId, listingId } = req.data ?? {};
  const w = (await db.doc(`wanted/${wantedId}`).get()).data();
  const l = (await db.doc(`listings/${listingId}`).get()).data();
  if (!w || w.status !== "active" || w.expiresAt.toMillis() < Date.now()) throw new HttpsError("failed-precondition", "Request is no longer active.");
  if (!l || l.sellerId !== uid || l.status !== "active") throw new HttpsError("permission-denied", "Respond with your own active listing.");
  if (w.ownerId === uid) throw new HttpsError("failed-precondition", "You cannot respond to your own request.");
  if (await isBlocked(uid, w.ownerId)) throw new HttpsError("permission-denied", "Unavailable.");
  await db.doc(`wanted/${wantedId}/responses/${listingId}`).create({
    responderId: uid, listingId, listingTitle: l.title, price: l.price, createdAt: FieldValue.serverTimestamp(),
  }).catch(() => { throw new HttpsError("already-exists", "Already responded with this listing."); });
  await db.doc(`notifications/wanted_${wantedId}_${listingId}`).set({
    userId: w.ownerId, type: "wanted_response", wantedId, listingId, title: w.title, price: l.price, read: false, createdAt: FieldValue.serverTimestamp(),
  });
  return { ok: true };
});

export const expireWanted = onSchedule({ schedule: "every 24 hours", region }, async () => {
  const s = await db.collection("wanted").where("status", "==", "active").where("expiresAt", "<", Timestamp.now()).get();
  await fanOut(s.docs.map((d) => [d.ref.path, { status: "expired", updatedAt: FieldValue.serverTimestamp() }] as [string, object]));
});
