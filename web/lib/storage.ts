import { connectStorageEmulator, deleteObject, getDownloadURL, getStorage, ref, uploadBytesResumable, type FirebaseStorage } from "firebase/storage";
import { USE_EMULATORS, getFirebaseApp } from "./firebase";
let s: FirebaseStorage | undefined;
const storage = () => { if (!s) { s = getStorage(getFirebaseApp()); if (USE_EMULATORS) connectStorageEmulator(s, "127.0.0.1", 9199); } return s; };
const MAX_BYTES = 5 * 1024 * 1024, TYPES = /^image\/(jpeg|png|webp|gif)$/;
// Uploads every blob: preview URL (path matches storage.rules) and returns final download URLs; existing https URLs pass through.
export async function uploadImages(kind: "listings" | "wanted" | "avatars", uid: string, urls: string[], onProgress?: (pct: number) => void) {
  const blobs = await Promise.all(urls.map(async (u) => (u.startsWith("blob:") ? await (await fetch(u)).blob() : null)));
  const total = blobs.reduce((a, b) => a + (b?.size ?? 0), 0) || 1; const sent = blobs.map(() => 0);
  return Promise.all(urls.map(async (u, i) => {
    const b = blobs[i]; if (!b) return u;
    if (!TYPES.test(b.type)) throw new Error("Only JPEG, PNG, WebP or GIF images can be uploaded.");
    if (b.size > MAX_BYTES) throw new Error("Each image must be under 5 MB.");
    const r = ref(storage(), `${kind}/${uid}/${Date.now()}-${i}`);
    await new Promise<void>((res, rej) => { const t = uploadBytesResumable(r, b, { contentType: b.type });
      t.on("state_changed", (p) => { sent[i] = p.bytesTransferred; onProgress?.(Math.round((sent.reduce((a, x) => a + x, 0) / total) * 100)); }, rej, () => res()); });
    return getDownloadURL(r);
  }));
}
export const deleteImages = (urls: string[]) => Promise.all(urls.filter((u) => u.includes("/o/") || u.includes("firebasestorage")).map((u) => deleteObject(ref(storage(), u)).catch(() => {})));
