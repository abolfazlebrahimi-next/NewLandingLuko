import "./globals.css";

export const metadata = {
  title: "لوکو — هر بازی، یک تجربه‌ی تازه برای یادگیری",
  description:
    "لوکو یادگیری رو به تجربه‌ای تبدیل می‌کنه که کودک دوست داره ادامه‌اش بده؛ با بازی مفاهیم رو تمرین می‌کنه، مهارت‌هاش رو به کار می‌گیره و شما می‌تونید روند یادگیری و پیشرفتش رو دنبال کنید.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
