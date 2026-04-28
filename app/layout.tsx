import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AgriSmart",
  description: "Data-driven crop, fertilizer, weather, and market guidance for farmers."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
