import type { Metadata } from "next";
import { Inter } from "next/font/google";
import type { ReactNode } from "react";

import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Global Cinema AI",
  description:
    "A premium, Netflix-style global streaming experience with smart country filters and AI subtitles.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} bg-black text-white`}>
      <body className="min-h-screen bg-black text-zinc-100 antialiased">
        <div className="relative isolate min-h-screen overflow-x-hidden bg-[radial-gradient(circle_at_top,_rgba(229,9,20,0.18),_transparent_40%),radial-gradient(circle_at_bottom,_rgba(212,175,55,0.08),_transparent_35%)]">
          {children}
        </div>
      </body>
    </html>
  );
}
