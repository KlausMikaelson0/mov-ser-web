import type { Metadata } from "next";
import { Inter } from "next/font/google";

import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Global Cinema AI",
  description:
    "Netflix-style global streaming experience with smart TMDB filters, legal content embeds, and AI subtitle generation."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} min-h-screen bg-black text-zinc-100 antialiased selection:bg-accentRed/40`}
      >
        <div className="relative min-h-screen overflow-x-clip">
          <div className="pointer-events-none fixed inset-0 -z-10 bg-hero-fade" />
          {children}
        </div>
      </body>
    </html>
  );
}
