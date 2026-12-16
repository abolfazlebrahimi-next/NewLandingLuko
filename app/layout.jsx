import localFont from "next/font/local";
import "./globals.css";

/* ---------- Fonts (from /public/fonts) ---------- */

const vazirmatn = localFont({
  src: [
    { path: "../public/fonts/Vazirmatn-Regular.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/Vazirmatn-Medium.woff2", weight: "500", style: "normal" },
    { path: "../public/fonts/Vazirmatn-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "../public/fonts/Vazirmatn-Bold.woff2", weight: "700", style: "normal" },
    { path: "../public/fonts/Vazirmatn-ExtraBold.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-vazirmatn",
  display: "swap",
  fallback: ["system-ui", "Segoe UI", "Tahoma", "sans-serif"],
});

const shoor = localFont({
  src: [
    { path: "../public/fonts/ShoorRounded-Medium.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/ShoorRounded-ExtraBold.woff2", weight: "800", style: "normal" },
    { path: "../public/fonts/ShoorRounded-Black.woff2", weight: "900", style: "normal" },
  ],
  variable: "--font-shoor",
  display: "swap",
  fallback: ["sans-serif"],
});

export const metadata = {
  title: "لوکو — هر بازی، یک تجربه‌ی تازه برای یادگیری",
  description:
    "بازی کن، یاد بگیر، رشد کن؛ یادگیری با لوکو برای کودک تو لذت‌بخش می‌شه.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className={`${vazirmatn.variable} ${shoor.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
