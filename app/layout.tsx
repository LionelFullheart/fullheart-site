import type { Metadata } from "next";
import "./globals.css";
import "./public-os.css";
import "./graphite.css";

export const metadata: Metadata = {
  title: "Fullheart Enterprises | Public Operating System",
  description:
    "Public Fullheart OS — the Fullheart Enterprises public development ledger for plans, published progress, and delivery records.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
