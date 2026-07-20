import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

type PublicVideo = {
  id: string;
  title: string;
  description: string;
  video_path: string;
  thumbnail_path: string | null;
  duration_seconds: number | null;
  view_count: number;
  published_at: string | null;
  created_at: string;
  profiles: {
    display_name: string;
    username: string;
  } | null | Array<{
    display_name: string;
    username: string;
  }>;
};

type PublicVideoPageProps = {
  params: Promise<{ id: string }>;
};

export const metadata: Metadata = { title: "Assistir vídeo" };

function formatDate(value: string | null) {
  if (!value) return "Publicado agora";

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

function formatViews(views: number) {
  return new Intl.NumberFormat("pt-BR", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(views);
}

function profileFromRelation(video: PublicVideo) {
  return Array.isArray(video.profiles) ? video.profiles[0] : video.profiles;
}

export default async function PublicVideoPage({ params }: PublicVideoPageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("videos")
    .select(`
      id,
      title,
      description,
      video_path,
      thumbnail_path,
      duration_seconds,
      view_count,
      published_at,
      created_at,
      profiles:owner_id (
        display_name,
        username
      )
    `)
    .eq("id", id)
    .eq("status", "published")
    .eq("is_public", true)
    .maybeSingle();

  if (error || !data) notFound();

  const video = data as unknown as PublicVideo;
  const videoUrl = supabase.storage.from("videos").getPublicUrl(video.video_path).data.publicUrl;
  const thumbnailUrl = video.thumbnail_path
    ? supabase.storage.from("thumbnails").getPublicUrl(video.thumbnail_path).data.publicUrl
    : undefined;
  const channel = profileFromRelation(video);
  const channelName = channel?.display_name ?? "Canal Streamly";

  return (
    <main className="min-h-screen bg-[#08090b] px-5 py-8 text-zinc-100 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between border-b border-white/8 pb-6">
          <Link href="/" className="flex items-center gap-2 font-bold tracking-tight">
            <span className="grid size-9 place-items-center rounded-xl bg-red-600">
              <svg viewBox="0 0 24 24" className="size-5 fill-white" aria-hidden="true"><path d="m9 7 8 5-8 5V7Z" /></svg>
            </span>
            <span className="text-lg">Streamly</span>
          </Link>
          <Link href="/" className="text-sm font-medium text-zinc-400 hover:text-white">Voltar para o feed</Link>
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

        <section className="mt-7">
          <h1 className="text-2xl font-bold leading-tight tracking-tight sm:text-3xl">{video.title}</h1>
          <p className="mt-3 text-sm text-zinc-500">
            {formatViews(video.view_count)} visualizações · {formatDate(video.published_at ?? video.created_at)} · {formatDuration(video.duration_seconds)}
          </p>

          <div className="mt-6 flex items-center gap-3 border-y border-white/8 py-5">
            <span className="grid size-11 place-items-center rounded-full bg-gradient-to-br from-red-500 to-fuchsia-700 text-sm font-bold text-white ring-2 ring-white/10" aria-hidden="true">
              {channelName.charAt(0).toUpperCase()}
            </span>
            <div>
              <p className="font-semibold text-zinc-200">{channelName}</p>
              {channel?.username && <p className="text-sm text-zinc-600">@{channel.username}</p>}
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-white/8 bg-white/[0.035] p-5">
            <h2 className="text-sm font-semibold text-zinc-300">Descrição</h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-zinc-400">{video.description || "Nenhuma descrição foi adicionada."}</p>
          </div>
        </section>
      </div>
    </main>
  );
}
