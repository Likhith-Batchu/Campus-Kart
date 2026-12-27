import Link from "next/link";
const T: Record<string, [string, string]> = {
  about: ["About Us", "CampusKart is a student-to-student marketplace for verified VIT Chennai students. Buy, sell and request what you need inside your own campus community."],
  contact: ["Contact", "Questions or a listing to report? Write to support@campuskart.example. Replace this address before launch."],
  privacy: ["Privacy Policy", "Draft placeholder. Your email is never shown to other students, and your phone number is visible only if you switch it on in your profile."],
  terms: ["Terms", "Draft placeholder. CampusKart connects students and does not handle payments or deliveries. Meet in public campus spots and inspect items before paying."] };
export default function Info({ params }: { params: { slug: string } }) {
  const t = T[params.slug] ?? ["Page not found", "That page does not exist."];
  return <main className="mx-auto min-h-[60vh] max-w-2xl px-4 py-12"><h1 className="mb-3 text-3xl font-bold">{t[0]}</h1><p className="text-slate-700">{t[1]}</p><Link href="/" className="btn-primary mt-6">Back to home</Link></main>;
}
