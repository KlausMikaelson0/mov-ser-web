import AuthForm from "@/components/AuthForm";

export default function AuthPage() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-7xl items-center px-4 py-16 md:px-6">
      <AuthForm />
    </main>
  );
}
