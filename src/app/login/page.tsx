import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Entrar",
  description: "Entre na sua conta do Streamly.",
};

function safeDestination(value?: string) {
  return value?.startsWith("/") && !value.startsWith("//") ? value : "/";
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next: requestedNext } = await searchParams;
  const next = safeDestination(requestedNext);
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) redirect(next);

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-[#08090b] px-5 py-8 text-zinc-100">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(220,38,38,.16),transparent_30%),radial-gradient(circle_at_85%_80%,rgba(124,58,237,.13),transparent_32%)]" />
      <div className="relative w-full max-w-md">
        <Link href="/" className="mx-auto flex w-fit items-center gap-2 font-bold tracking-tight">
          <span className="grid size-10 place-items-center rounded-xl bg-red-600 shadow-lg shadow-red-600/20">
            <svg viewBox="0 0 24 24" className="size-5 fill-white" aria-hidden="true"><path d="m9 7 8 5-8 5V7Z" /></svg>
          </span>
          <span className="text-xl">Streamly</span>
        </Link>

        <section className="mt-8 rounded-[2rem] border border-white/10 bg-white/[0.045] p-6 shadow-2xl shadow-black/30 backdrop-blur sm:p-9">
          <div className="mb-8 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-400">Bem-vindo de volta</p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight">Entre na sua conta</h1>
            <p className="mt-2 text-sm text-zinc-500">Continue assistindo e compartilhando.</p>
          </div>
          <LoginForm next={next} />
        </section>
      </div>
    </main>
  );
}
