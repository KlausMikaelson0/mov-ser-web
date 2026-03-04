"use client";

import { Loader2, LogIn, LogOut } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { getCurrentUser } from "@/lib/services/myListService";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function AuthForm() {
  const client = useMemo(() => getSupabaseBrowserClient(), []);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(false);

  useEffect(() => {
    const init = async () => {
      if (!client) {
        return;
      }
      const user = await getCurrentUser(client);
      setIsSignedIn(Boolean(user));
    };

    void init();
  }, [client]);

  const signIn = async () => {
    if (!client || !email) {
      return;
    }

    setIsLoading(true);
    setMessage(null);
    try {
      const { error } = await client.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo:
            typeof window !== "undefined" ? `${window.location.origin}/my-list` : undefined
        }
      });

      if (error) {
        throw error;
      }

      setMessage("Magic link sent. Check your email to finish sign-in.");
    } catch (error) {
      console.error(error);
      setMessage("Unable to send magic link. Verify Supabase configuration.");
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    if (!client) {
      return;
    }

    setIsLoading(true);
    setMessage(null);
    try {
      const { error } = await client.auth.signOut();
      if (error) {
        throw error;
      }
      setIsSignedIn(false);
      setMessage("Signed out successfully.");
    } catch (error) {
      console.error(error);
      setMessage("Unable to sign out.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!client) {
    return (
      <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-6 text-sm text-zinc-300">
        Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to enable authentication.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md rounded-xl border border-zinc-800 bg-zinc-950/80 p-6">
      <h1 className="text-2xl font-semibold text-white">Sign in to Global Cinema AI</h1>
      <p className="mt-2 text-sm text-zinc-300">
        Use passwordless email login to save movies to My List.
      </p>

      {!isSignedIn ? (
        <div className="mt-5 space-y-3">
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white outline-none focus:border-accentRed"
          />
          <button
            type="button"
            onClick={signIn}
            disabled={isLoading || !email}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-accentRed px-4 py-2 text-sm font-semibold text-white hover:bg-red-600 disabled:opacity-70"
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
            Send Magic Link
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={signOut}
          disabled={isLoading}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:border-accentGold/70 disabled:opacity-70"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
          Sign Out
        </button>
      )}

      {message && <p className="mt-4 text-sm text-accentGold">{message}</p>}
    </div>
  );
}
