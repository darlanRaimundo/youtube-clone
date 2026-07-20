import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Meus vídeos" };

function formatDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value));
}

export default async function MyVideosPage({
  searchParams,
}: {
  searchParams: Promise<{ enviado?: string; apagado?: string; limpeza?: string }>;
}) {
  const { enviado, apagado, limpeza } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/studio/videos");

  const { data: videos, error } = await supabase
    .from("videos")
    .select("id, title, thumbnail_path, status, is_public, view_count, created_at")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <main className="min-h-screen bg-[#08090b] px-5 py-8 text-zinc-100 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between border-b border-white/8 pb-6">
          <Link href="/" className="flex items-center gap-2 font-bold tracking-tight"><span className="grid size-9 place-items-center rounded-xl bg-red-600"><svg viewBox="0 0 24 24" className="size-5 fill-white"><path d="m9 7 8 5-8 5V7Z" /></svg></span><span className="text-lg">Streamly</span></Link>
          <Link href="/studio/videos/novo" className="rounded-full bg-red-600 px-4 py-2.5 text-sm font-semibold hover:bg-red-500">Publicar vídeo</Link>
        </header>

        <div className="mt-10 flex items-end justify-between gap-5">
          <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-400">Studio do criador</p><h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Meus vídeos</h1></div>
          <p className="text-sm text-zinc-500">{videos?.length ?? 0} publicação{videos?.length === 1 ? "" : "ões"}</p>
        </div>

        {enviado === "1" && <p role="status" className="mt-7 rounded-2xl border border-emerald-400/15 bg-emerald-500/8 px-5 py-4 text-sm text-emerald-300">Vídeo publicado com sucesso.</p>}
        {apagado === "1" && limpeza !== "pendente" && <p role="status" className="mt-7 rounded-2xl border border-emerald-400/15 bg-emerald-500/8 px-5 py-4 text-sm text-emerald-300">Vídeo apagado com sucesso.</p>}
        {apagado === "1" && limpeza === "pendente" && <p role="status" className="mt-7 rounded-2xl border border-amber-400/15 bg-amber-500/8 px-5 py-4 text-sm text-amber-200">O vídeo foi removido do canal, mas alguns arquivos ainda precisam ser limpos do Storage.</p>}
        {error && <p role="alert" className="mt-7 rounded-2xl border border-red-400/15 bg-red-500/8 px-5 py-4 text-sm text-red-300">Não foi possível carregar seus vídeos.</p>}

        {!error && videos?.length === 0 ? (
          <section className="mt-8 grid min-h-80 place-items-center rounded-[2rem] border border-dashed border-white/12 bg-white/[0.02] px-5 text-center">
            <div><span className="mx-auto grid size-14 place-items-center rounded-full bg-white/5 text-zinc-500"><svg viewBox="0 0 24 24" className="size-7" fill="none"><path d="m9 8 7 4-7 4V8ZM4 5h16v14H4V5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /></svg></span><h2 className="mt-5 text-xl font-semibold">Seu canal ainda está vazio</h2><p className="mt-2 text-sm text-zinc-500">Publique seu primeiro vídeo e comece a construir sua audiência.</p><Link href="/studio/videos/novo" className="mt-6 inline-flex rounded-full bg-white px-5 py-3 text-sm font-semibold text-zinc-950 hover:bg-zinc-200">Publicar primeiro vídeo</Link></div>
          </section>
        ) : (
          <section className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {videos?.map((video) => {
              const thumbnailUrl = video.thumbnail_path
                ? supabase.storage.from("thumbnails").getPublicUrl(video.thumbnail_path).data.publicUrl
                : null;
              return (
                <Link key={video.id} href={`/studio/videos/${video.id}`} className="group overflow-hidden rounded-2xl border border-white/8 bg-white/[0.03] transition hover:-translate-y-0.5 hover:border-white/15 hover:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500">
                  <article>
                    <div className="relative grid aspect-video place-items-center bg-gradient-to-br from-zinc-800 to-zinc-950 bg-cover bg-center" style={thumbnailUrl ? { backgroundImage: `linear-gradient(rgba(0,0,0,.1),rgba(0,0,0,.25)),url(${thumbnailUrl})` } : undefined}>
                      {!thumbnailUrl && <svg viewBox="0 0 24 24" className="size-10 text-zinc-700" fill="none"><path d="m9 8 7 4-7 4V8Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>}
                      <span className="absolute grid size-12 place-items-center rounded-full bg-black/65 text-white opacity-0 shadow-xl backdrop-blur transition group-hover:opacity-100 group-focus-visible:opacity-100"><svg viewBox="0 0 24 24" className="ml-0.5 size-6 fill-current"><path d="m9 7 8 5-8 5V7Z" /></svg></span>
                    </div>
                    <div className="p-4"><h2 className="line-clamp-2 font-semibold leading-snug group-hover:text-red-300">{video.title}</h2><div className="mt-3 flex flex-wrap gap-2 text-xs"><span className={`rounded-full px-2.5 py-1 ${video.is_public ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-300"}`}>{video.is_public ? "Público" : "Privado"}</span><span className="rounded-full bg-white/5 px-2.5 py-1 text-zinc-500">{video.view_count} visualizações</span></div><div className="mt-3 flex items-center justify-between gap-3"><p className="text-xs text-zinc-600">Publicado em {formatDate(video.created_at)}</p><span className="text-xs font-medium text-zinc-400 group-hover:text-white">Assistir →</span></div></div>
                  </article>
                </Link>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}
