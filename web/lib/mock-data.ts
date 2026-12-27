import type { Convo, Listing, Notif, PricePoint, Seller, Wanted } from "./types";
export const ME = "u0";
const day = 864e5, ago = (d: number) => new Date(Date.now() - d * day).toISOString();
export const sellers: Seller[] = [
  { id: "u0", name: "Aarav Menon", branch: "CSE, 3rd year", phone: "9876500000", phoneVisible: true, verified: true },
  { id: "u1", name: "Diya Raman", branch: "ECE, 2nd year", phone: "9876500001", phoneVisible: true, verified: true },
  { id: "u2", name: "Karthik Subramanian", branch: "Mechanical, 4th year", phone: "9876500002", phoneVisible: false, verified: true },
  { id: "u3", name: "Meera Iyer", branch: "BBA, 1st year", phone: "9876500003", phoneVisible: true, verified: true },
];
type Row = [string, string, number, string, boolean, string, number | undefined, string, string];
const rows: Row[] = [
  ["Casio fx-991EX ClassWiz", "calculators", 750, "like-new", true, "u1", 900, "MB Library", "Scientific calculator, barely used. Cover included."],
  ["Engineering Mathematics by Kreyszig", "books", 350, "good", true, "u2", undefined, "AB1 Lobby", "10th edition, light highlighting in chapters 1 to 4."],
  ["Boat Rockerz 450 headphones", "electronics", 900, "good", true, "u1", 1200, "Hostel Block C", "Bluetooth, 10 hours of battery, ear cushions replaced."],
  ["Study table with chair", "furniture", 2200, "used", false, "u3", undefined, "Ladies Hostel", "Foldable wood table sized for hostel rooms."],
  ["Hero Sprint 21T cycle", "cycles-sports", 3800, "used", true, "u0", 4500, "Main Gate", "21 gears, new tyres last semester, lock included."],
  ["Philips 1.5L electric kettle", "hostel", 450, "like-new", false, "u2", undefined, "Hostel Block D", "Used for two months, works perfectly."],
  ["PS4 Slim 500GB with 2 controllers", "gaming", 16500, "good", true, "u3", undefined, "Hostel Block A", "Comes with FIFA 23 and two other games."],
  ["Lab coat, size M, unused", "lab", 250, "brand-new", false, "u0", undefined, "Lab Complex", "Bought the wrong size, tags still on."],
  ["Drafter and graphics kit", "lab", 400, "good", true, "u1", undefined, "AB2", "Mini drafter, set squares, compass, templates."],
  ["Single cot mattress, 4 inch", "hostel", 1200, "used", true, "u2", undefined, "Hostel Block B", "Clean, with washable cover. Pickup only."],
  ["Logitech M331 silent mouse", "electronics", 550, "like-new", false, "u0", undefined, "Library", "Silent clicks, receiver included."],
  ["Introduction to Algorithms (CLRS)", "books", 600, "good", true, "u3", 750, "Library", "3rd edition. Some pencil notes in the margins."],
  ["Yonex Astrox badminton racquet", "cycles-sports", 1800, "like-new", true, "u1", undefined, "Sports Complex", "Strung last month, with cover."],
  ["Leather jacket, size L", "fashion", 1500, "good", true, "u2", undefined, "Hostel Block D", "Worn one winter, no marks."],
  ["Raspberry Pi 4 (4GB) kit", "electronics", 4200, "like-new", true, "u0", 4800, "Hostel Block A", "Case, power supply and 32GB SD card included."],
  ["Arduino Uno with sensor bundle", "lab", 900, "good", true, "u3", undefined, "AB1", "Uno, breadboard, 20 sensors, jumper wires."],
  ["Four tier bookshelf", "furniture", 1400, "good", true, "u1", undefined, "Ladies Hostel", "Assembled, easy to dismantle for transport."],
  ["Mini fridge 50L", "hostel", 4500, "used", true, "u2", undefined, "Hostel Block C", "Cools well, 2 years old, selling as I graduate."],
];
export const listings0: Listing[] = rows.map((r, i) => ({ id: `l${i + 1}`, sellerId: r[5], title: r[0], description: r[8], category: r[1], price: r[2], prevPrice: r[6],
  negotiable: r[4], condition: r[3], campusLocation: r[7], status: i === 7 ? "sold" : i === 10 ? "inactive" : "active",
  imageUrls: i % 3 === 0 ? [] : [`https://picsum.photos/seed/ck${i}/640/480`, `https://picsum.photos/seed/ck${i}b/640/480`],
  favouriteCount: ((i * 7) % 11) + 1, createdAt: ago(i * 0.8 + 0.1) }));
export const histories0: Record<string, PricePoint[]> = Object.fromEntries(listings0.map((l) => [l.id,
  l.prevPrice ? [{ type: "initial", oldPrice: null, newPrice: l.prevPrice, createdAt: l.createdAt }, { type: "change", oldPrice: l.prevPrice, newPrice: l.price, createdAt: ago(0.3) }]
    : [{ type: "initial", oldPrice: null, newPrice: l.price, createdAt: l.createdAt }]] as [string, PricePoint[]]));
const w = (id: string, ownerId: string, title: string, category: string, description: string, maxBudget: number, c: number, responses: Wanted["responses"] = []): Wanted =>
  ({ id, ownerId, title, category, description, maxBudget, status: "active", expiresAt: ago(-(10 + c)), createdAt: ago(c), responses });
export const wanted0: Wanted[] = [
  w("w1", "u2", "Casio fx-82MS or similar calculator", "calculators", "Need a working scientific calculator for exams. Any condition is fine.", 500, 1),
  w("w2", "u3", "Mattress for a single cot", "hostel", "Preferably 4 inch and clean. I can pick up from any hostel block.", 1000, 2),
  w("w3", "u1", "Used Arduino starter kit", "lab", "For the embedded systems lab. Uno plus basic sensors is enough.", 700, 3),
  w("w4", "u0", "Second-hand mini fridge", "hostel", "Under 60L, working condition, pickup from Block A.", 4000, 1, [{ listingId: "l18", responderId: "u2", createdAt: ago(0.3) }]),
  w("w5", "u2", "Noise cancelling headphones", "electronics", "Sony or Bose preferred, battery should hold at least 6 hours.", 3000, 4),
];
export const convos0: Convo[] = [
  { id: "c1", listingId: "l1", otherId: "u1", unread: 1, messages: [
    { id: "m1", senderId: ME, text: "Hi! Is the calculator still available?", createdAt: ago(0.5) },
    { id: "m2", senderId: "u1", text: "Yes it is. I can meet near the MB library at 5pm.", createdAt: ago(0.4) }] },
  { id: "c2", listingId: "l5", otherId: "u3", unread: 2, messages: [
    { id: "m3", senderId: "u3", text: "Would you take 3200 for the cycle?", createdAt: ago(0.2) },
    { id: "m4", senderId: "u3", text: "I can pick it up today.", createdAt: ago(0.1) }] },
];
export const notifs0: Notif[] = [
  { id: "n1", type: "price_drop", text: "Casio fx-991EX ClassWiz dropped from ₹900 to ₹750 (16.7% off)", href: "/product/l1", read: false, createdAt: ago(0.2) },
  { id: "n2", type: "price_drop", text: "Boat Rockerz 450 headphones dropped from ₹1,200 to ₹900 (25% off)", href: "/product/l3", read: false, createdAt: ago(0.3) },
  { id: "n3", type: "message", text: "Meera Iyer sent you a message about your cycle", href: "/messages?c=c2", read: false, createdAt: ago(0.1) },
  { id: "n4", type: "wanted_response", text: "Karthik responded to your request for a mini fridge", href: "/wanted/w4", read: true, createdAt: ago(0.3) },
];
