import "./globals.css";
import type { Metadata } from "next";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import Link from "next/link";
import { AuthProvider } from "@/lib/auth-context";
import { Shell } from "@/components/Shell";
import { Toaster } from "@/components/ui";
const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display" });
const body = DM_Sans({ subsets: ["latin"], variable: "--font-body" });
export const metadata: Metadata = { title: "CampusKart: Buy. Sell. Connect. All within VIT.", description: "The student marketplace for VIT Chennai." };
const INFO: [string, string][] = [["about", "About Us"], ["contact", "Contact"], ["privacy", "Privacy Policy"], ["terms", "Terms"]];
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en" className={`${display.variable} ${body.variable}`}><body>
    <AuthProvider><Shell>{children}</Shell></AuthProvider><Toaster />
    <footer className="mt-16 bg-navy text-slate-300"><div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-10 sm:flex-row sm:justify-between">
      <div><p className="font-display text-lg font-extrabold text-white">CampusKart</p><p className="text-sm">Buy. Sell. Connect. All within VIT.</p></div>
      <nav className="flex flex-wrap gap-5 text-sm">{INFO.map(([s, l]) => <Link key={s} href={`/info/${s}`} className="hover:text-white">{l}</Link>)}</nav></div></footer>
  </body></html>);
}
