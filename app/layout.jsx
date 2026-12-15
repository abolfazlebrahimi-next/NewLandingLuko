import "./globals.css";

export const metadata = {
  title: "Myna UI — Find Your Tribe, Build Your Network",
  description:
    "Connect with like-minded students for fun, friendships, and future opportunities.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
