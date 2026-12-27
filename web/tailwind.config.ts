import type { Config } from "tailwindcss";
export default { content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { navy: { DEFAULT: "#0B1F4B", 700: "#1B3A7A" }, marigold: "#FFB627", paper: "#F7F7F4", ink: "#0F172A" },
    fontFamily: { display: ["var(--font-display)", "sans-serif"], sans: ["var(--font-body)", "system-ui", "sans-serif"] } } },
  plugins: [] } satisfies Config;
