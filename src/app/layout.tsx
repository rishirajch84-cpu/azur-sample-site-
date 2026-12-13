import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AURA — The Future, In Motion",
  description:
    "Discover AURA. A new expression of electric performance, timeless design, and intelligent mobility.",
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
