import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import { DeleteVideoButton } from "./delete-video-button";

export const metadata: Metadata = { title: "Visualizar vídeo" };

function formatDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

function formatDuration(seconds: number | null) {
  if (!seconds) return "Duração indisponível";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`
    : `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

export default async function StudioVideoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=/studio/videos/${encodeURIComponent(id)}`);

  const { data: video, error } = await supabase
    .from("videos")
    .select("id, title, description, video_path, thumbnail_path, duration_seconds, status, is_public, view_count, created_at")
    .eq("id", id)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (error || !video) notFound();

  const videoUrl = supabase.storage.from("videos").getPublicUrl(video.video_path).data.publicUrl;
  const thumbnailUrl = video.thumbnail_path
    ? supabase.storage.from("thumbnails").getPublicUrl(video.thumbnail_path).data.publicUrl
    : undefined;

  return (
    <main className="min-h-screen bg-[#08090b] px-5 py-8 text-zinc-100 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between border-b border-white/8 pb-6">
          <Link href="/" className="flex items-center gap-2 font-bold tracking-tight"><span className="grid size-9 place-items-center rounded-xl bg-red-600"><svg viewBox="0 0 24 24" className="size-5 fill-white"><path d="m9 7 8 5-8 5V7Z" /></svg></span><span className="text-lg">Streamly</span></Link>
          <Link href="/studio/videos" className="text-sm font-medium text-zinc-400 hover:text-white">← Meus vídeos</Link>
        </header>

        <section className="mt-8 overflow-hidden rounded-[1.5rem] border border-white/10 bg-black shadow-2xl shadow-black/40">
          <video
            src={videoUrl}
            poster={thumbnailUrl}
            controls
            preload="metadata"
            playsInline
            className="aspect-video w-full bg-black object-contain"
          >
            Seu navegador não consegue reproduzir este vídeo.
          </video>
        </section>

        <section className="mt-7 grid gap-7 lg:grid-cols-[1fr_auto]">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className={`rounded-full px-2.5 py-1 ${video.is_public ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-300"}`}>{video.is_public ? "Público" : "Privado"}</span>
              <span className="rounded-full bg-white/5 px-2.5 py-1 text-zinc-500">{video.status === "published" ? "Publicado" : video.status}</span>
            </div>
            <h1 className="mt-4 text-2xl font-bold leading-tight tracking-tight sm:text-3xl">{video.title}</h1>
            <p className="mt-3 text-sm text-zinc-500">{video.view_count} visualizações · {formatDate(video.created_at)} · {formatDuration(video.duration_seconds)}</p>
            <div className="mt-7 rounded-2xl border border-white/8 bg-white/[0.035] p-5">
              <h2 className="text-sm font-semibold text-zinc-300">Descrição</h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-zinc-400">{video.description || "Nenhuma descrição foi adicionada."}</p>
            </div>
          </div>

          <div className="flex h-fit flex-col gap-3">
            <Link href="/studio/videos/novo" className="rounded-full border border-white/10 px-5 py-3 text-center text-sm font-medium text-zinc-300 hover:bg-white/5 hover:text-white">Publicar outro vídeo</Link>
            <DeleteVideoButton videoId={video.id} title={video.title} />
          </div>
        </section>
      </div>
    </main>
  );
}
