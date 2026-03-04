"use client";

import Link from "next/link";
import { useState } from "react";
import { Mail, ArrowLeft } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/browser";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    setMessage(null);
    try {
      const supabase = supabaseBrowser();
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/`
        }
      });
      if (error) throw error;
      setStatus("sent");
      setMessage("Check your email for the magic link.");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Failed to send magic link.");
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-white">
        <ArrowLeft className="h-4 w-4" />
        Back
      </Link>

      <h1 className="mt-6 text-2xl font-semibold tracking-tight">Sign in</h1>
      <p className="mt-2 text-sm text-white/60">Use a magic link (no password). Your list syncs across devices.</p>

      <form onSubmit={onSubmit} className="mt-6 space-y-3 rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
        <label className="block">
          <div className="text-xs font-semibold text-white/75">Email</div>
          <div className="mt-2 flex items-center gap-2 rounded-xl bg-black/40 px-3 py-2 ring-1 ring-white/10">
            <Mail className="h-4 w-4 text-white/60" />
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              required
              placeholder="you@example.com"
              className="w-full bg-transparent text-sm text-white placeholder:text-white/35 outline-none"
            />
          </div>
        </label>

        <button
          type="submit"
          disabled={status === "sending"}
          className="w-full rounded-xl bg-gca-red px-4 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:brightness-110 disabled:opacity-60"
        >
          {status === "sending" ? "Sending…" : "Send magic link"}
        </button>

        {message ? <div className="text-sm text-white/70">{message}</div> : null}
      </form>
    </div>
  );
}

