"use server";

import type { Metadata } from "next";
import Link from "next/link";

import { SignUpForm } from "./signup-form";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Criar conta",
    description: "Crie seu canal e comece a compartilhar seus vídeos no Streamly.",
  };
}

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ confirmacao?: string }>;
}) {
  const { confirmacao } = await searchParams;

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#08090b] px-5 py-8 text-zinc-100 sm:py-12">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_10%_20%,rgba(220,38,38,.15),transparent_30%),radial-gradient(circle_at_90%_80%,rgba(124,58,237,.12),transparent_30%)]" />
      <div className="relative mx-auto max-w-5xl">
        <Link href="/" className="inline-flex items-center gap-2 font-bold tracking-tight">
          <span className="grid size-9 place-items-center rounded-xl bg-red-600 shadow-lg shadow-red-600/20">
            <svg viewBox="0 0 24 24" className="size-5 fill-white" aria-hidden="true"><path d="m9 7 8 5-8 5V7Z" /></svg>
          </span>
          <span className="text-lg">Streamly</span>
        </Link>

        <div className="mt-10 grid items-center gap-12 lg:grid-cols-[.8fr_1.2fr] lg:gap-20">
          <section className="hidden lg:block">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-red-400">Seu canal começa aqui</p>
            <h1 className="mt-4 text-5xl font-bold leading-[1.06] tracking-[-0.045em]">Mostre ao mundo o que você cria.</h1>
            <p className="mt-5 max-w-md leading-7 text-zinc-400">Publique vídeos, encontre sua audiência e faça parte de uma comunidade que valoriza novas ideias.</p>
            <ul className="mt-8 space-y-4 text-sm text-zinc-300">
              {["Seu canal, sua identidade", "Upload e compartilhamento de vídeos", "Comunidade de criadores"].map((item) => (
                <li key={item} className="flex items-center gap-3"><span className="grid size-6 place-items-center rounded-full bg-red-500/10 text-red-400"><svg viewBox="0 0 24 24" className="size-3.5" fill="none"><path d="m6 12.5 3.5 3.5L18 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></span>{item}</li>
              ))}
            </ul>
          </section>

          <section className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-6 shadow-2xl shadow-black/30 backdrop-blur sm:p-9">
            <div className="mb-7">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-400 lg:hidden">Seu canal começa aqui</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight">Crie sua conta</h2>
              <p className="mt-2 text-sm text-zinc-500">É gratuito e leva menos de um minuto.</p>
            </div>
            {confirmacao === "erro" && (
              <p role="alert" className="mb-6 rounded-xl border border-amber-400/15 bg-amber-500/8 px-4 py-3 text-sm leading-6 text-amber-200">
                O link de confirmação é inválido ou expirou. Tente criar a conta novamente.
              </p>
            )}
            <SignUpForm />
          </section>
        </div>
      </div>
    </main>
  );
}
