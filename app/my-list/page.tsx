import MyListView from "@/components/MyListView";
import Navbar from "@/components/Navbar";

export const dynamic = "force-dynamic";

export default function MyListPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6">
        <h1 className="text-2xl font-semibold text-white">My List</h1>
        <p className="mt-1 text-sm text-zinc-300">
          Your saved titles are synced with Supabase authentication.
        </p>
        <section className="mt-6">
          <MyListView />
        </section>
      </main>
    </>
  );
}
