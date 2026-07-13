import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "E-mail confirmado" };

export default function ConfirmedPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#08090b] px-5 text-zinc-100">
      <section className="w-full max-w-lg rounded-[2rem] border border-white/10 bg-white/[0.04] p-8 text-center sm:p-12">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-400/20">
          <svg viewBox="0 0 24 24" className="size-8" fill="none"><path d="m5 12.5 4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
        <h1 className="mt-6 text-3xl font-bold tracking-tight">E-mail confirmado</h1>
        <p className="mt-3 leading-7 text-zinc-400">Sua conta e seu canal estão ativos. Agora você já pode explorar o Streamly.</p>
        <Link href="/" className="mt-8 inline-flex rounded-full bg-white px-5 py-3 text-sm font-semibold text-zinc-950 hover:bg-zinc-200">Ir para o início</Link>
      </section>
    </main>
  );
}
