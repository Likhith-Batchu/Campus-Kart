import { Laptop, BookOpen, Calculator, BedDouble, Armchair, Bike, Shirt, Gamepad2, FlaskConical, Package } from "lucide-react";
export const CATEGORIES = [
  { slug: "electronics", label: "Electronics", icon: Laptop }, { slug: "books", label: "Books and Study Materials", icon: BookOpen },
  { slug: "calculators", label: "Calculators", icon: Calculator }, { slug: "hostel", label: "Hostel Essentials", icon: BedDouble },
  { slug: "furniture", label: "Furniture", icon: Armchair }, { slug: "cycles-sports", label: "Cycles and Sports", icon: Bike },
  { slug: "fashion", label: "Fashion and Accessories", icon: Shirt }, { slug: "gaming", label: "Gaming", icon: Gamepad2 },
  { slug: "lab", label: "Lab Equipment", icon: FlaskConical }, { slug: "misc", label: "Miscellaneous", icon: Package },
];
export const catOf = (s: string) => CATEGORIES.find((c) => c.slug === s) ?? CATEGORIES[9];
export const CONDITIONS: [string, string][] = [["brand-new", "Brand New"], ["like-new", "Like New"], ["good", "Good"], ["used", "Used"], ["heavily-used", "Heavily Used"]];
export const condLabel = (s?: string) => CONDITIONS.find((c) => c[0] === s)?.[1] ?? "";
export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
export const ago = (iso: string) => { const s = (Date.now() - +new Date(iso)) / 1000;
  return s < 3600 ? `${Math.max(1, Math.round(s / 60))}m ago` : s < 86400 ? `${Math.round(s / 3600)}h ago` : `${Math.round(s / 86400)}d ago`; };
export const left = (iso: string) => `${Math.max(0, Math.ceil((+new Date(iso) - Date.now()) / 864e5))} days left`;
export const stamp = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
