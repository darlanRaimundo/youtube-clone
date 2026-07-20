import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import { UploadVideoForm } from "./upload-video-form";

export const metadata: Metadata = { title: "Publicar vídeo" };

export default async function NewVideoPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/studio/videos/novo");

  return (
    <main className="min-h-screen bg-[#08090b] px-5 py-8 text-zinc-100 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between border-b border-white/8 pb-6">
          <Link href="/" className="flex items-center gap-2 font-bold tracking-tight"><span className="grid size-9 place-items-center rounded-xl bg-red-600"><svg viewBox="0 0 24 24" className="size-5 fill-white"><path d="m9 7 8 5-8 5V7Z" /></svg></span><span className="text-lg">Streamly</span></Link>
          <Link href="/studio/videos" className="text-sm font-medium text-zinc-400 hover:text-white">Meus vídeos</Link>
        </header>

        <div className="mb-9 mt-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-400">Studio do criador</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Publicar novo vídeo</h1>
          <p className="mt-3 text-sm leading-6 text-zinc-500">O upload pode ser retomado automaticamente se sua conexão oscilar.</p>
        </div>

        <section className="rounded-[2rem] border border-white/10 bg-white/[0.035] p-5 sm:p-8">
          <UploadVideoForm userId={user.id} />
        </section>
      </div>
    </main>
  );
}
