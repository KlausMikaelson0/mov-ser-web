import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Global Cinema AI",
  description: "A premium, Netflix-style streaming experience with smart discovery and AI subtitles."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-dvh bg-gc-black font-sans text-gc-text">
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}

