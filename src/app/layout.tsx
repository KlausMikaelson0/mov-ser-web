import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Global Cinema AI",
  description: "A premium, Netflix-style global streaming experience with AI subtitle hooks."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-black text-white antialiased">
        <Suspense
          fallback={<div className="fixed inset-x-0 top-0 z-50 h-16 border-b border-white/10 bg-black/70 backdrop-blur" />}
        >
          <Navbar />
        </Suspense>
        <main className="pt-16">{children}</main>
      </body>
    </html>
  );
}

