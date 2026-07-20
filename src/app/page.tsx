import Link from "next/link";

import { createClient } from "@/lib/supabase/server";

import { signOut } from "./auth/actions";
import { HomeMenu } from "./home-menu";

const categories = ["Tudo", "Música", "Games", "Tecnologia", "Ao vivo", "Design"];

type FeedVideo = {
  id: string;
  title: string;
  description: string;
  thumbnail_path: string | null;
  duration_seconds: number | null;
  view_count: number;
  published_at: string | null;
  created_at: string;
  profiles: {
    display_name: string;
    username: string;
    avatar_path: string | null;
  } | null | Array<{
    display_name: string;
    username: string;
    avatar_path: string | null;
  }>;
};

function Icon({ path, className = "size-5" }: { path: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={path} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function formatDuration(seconds: number | null) {
  if (!seconds) return null;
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

function formatPublishedDate(value: string | null) {
  if (!value) return "Publicado agora";

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function searchHref(category: string) {
  return category === "Tudo" ? "/" : `/?q=${encodeURIComponent(category)}`;
}

function profileFromRelation(video: FeedVideo) {
  return Array.isArray(video.profiles) ? video.profiles[0] : video.profiles;
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const searchTerm = typeof q === "string" ? q.trim() : "";
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = user
    ? await supabase
        .from("profiles")
        .select("display_name, username")
        .eq("id", user.id)
        .maybeSingle()
    : { data: null };
  const displayName = profile?.display_name ?? user?.email?.split("@")[0] ?? "Criador";

  let feedQuery = supabase
    .from("videos")
    .select(`
      id,
      title,
      description,
      thumbnail_path,
      duration_seconds,
      view_count,
      published_at,
      created_at,
      profiles:owner_id (
        display_name,
        username,
        avatar_path
      )
    `)
    .eq("status", "published")
    .eq("is_public", true)
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(18);

  if (searchTerm) {
    feedQuery = feedQuery.ilike("title", `%${searchTerm}%`);
  }

  const { data, error } = await feedQuery;
  const videos = (data ?? []) as unknown as FeedVideo[];

  return (
    <div className="min-h-screen bg-[#08090b] text-zinc-100">
      <header className="sticky top-0 z-20 border-b border-white/8 bg-[#08090b]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-18 max-w-7xl items-center gap-5 px-5 lg:px-8">
          <HomeMenu authenticated={Boolean(user)} />
          <Link href="/" className="flex items-center gap-2 font-bold tracking-tight">
            <span className="grid size-9 place-items-center rounded-xl bg-red-600 shadow-lg shadow-red-600/20">
              <svg viewBox="0 0 24 24" className="size-5 fill-white" aria-hidden="true"><path d="m9 7 8 5-8 5V7Z" /></svg>
            </span>
            <span className="text-lg">Streamly</span>
          </Link>
          <form action="/" className="mx-auto hidden w-full max-w-xl items-center md:flex">
            <label className="flex h-11 flex-1 items-center gap-3 rounded-l-full border border-white/10 bg-white/[0.035] px-5 focus-within:border-red-500/60">
              <Icon path="m21 21-4.3-4.3m2.3-5.2a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z" className="size-4 text-zinc-500" />
              <input name="q" defaultValue={searchTerm} className="w-full bg-transparent text-sm outline-none placeholder:text-zinc-600" placeholder="Pesquisar vídeos" />
            </label>
            <button type="submit" className="grid h-11 w-14 place-items-center rounded-r-full border border-l-0 border-white/10 bg-white/[0.06] text-zinc-300" aria-label="Pesquisar">
              <Icon path="m21 21-4.3-4.3m2.3-5.2a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z" className="size-4" />
            </button>
          </form>
          <Link href="/studio/videos/novo" className="ml-auto hidden items-center gap-2 rounded-full border border-white/10 px-4 py-2.5 text-sm font-medium transition hover:bg-white/8 sm:flex md:ml-0">
            <Icon path="M12 5v14M5 12h14" className="size-4" /> Criar
          </Link>
          {user ? (
            <div className="flex items-center gap-3">
              <div className="hidden text-right lg:block">
                <p className="max-w-32 truncate text-sm font-medium text-zinc-200">{displayName}</p>
                {profile?.username && <p className="max-w-32 truncate text-xs text-zinc-600">@{profile.username}</p>}
              </div>
              <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-red-500 to-fuchsia-700 text-sm font-bold text-white ring-2 ring-white/10" aria-hidden="true">
                {displayName.charAt(0).toUpperCase()}
              </span>
              <form action={signOut}>
                <button type="submit" className="text-sm font-medium text-zinc-500 transition hover:text-white">Sair</button>
              </form>
            </div>
          ) : (
            <>
              <Link href="/login" className="hidden text-sm font-medium text-zinc-300 transition hover:text-white sm:block">Entrar</Link>
              <Link href="/cadastro" className="rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200">Criar conta</Link>
            </>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 pb-16 pt-8 lg:px-8">
        <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-zinc-900 px-7 py-10 sm:px-12 sm:py-14">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_28%,rgba(220,38,38,.38),transparent_26%),radial-gradient(circle_at_90%_80%,rgba(124,58,237,.28),transparent_30%)]" />
          <div className="absolute -right-12 top-4 hidden aspect-video w-[46%] rotate-[-5deg] rounded-2xl border border-white/15 bg-gradient-to-br from-red-500 via-fuchsia-700 to-zinc-950 shadow-2xl shadow-red-950/60 md:block">
            <div className="grid h-full place-items-center"><span className="grid size-20 place-items-center rounded-full bg-white/15 backdrop-blur"><svg viewBox="0 0 24 24" className="ml-1 size-9 fill-white"><path d="m9 7 8 5-8 5V7Z" /></svg></span></div>
          </div>
          <div className="relative max-w-2xl">
            <span className="mb-5 inline-flex rounded-full border border-red-400/25 bg-red-500/10 px-3 py-1 text-xs font-semibold tracking-widest text-red-300">DESCUBRA. CRIE. COMPARTILHE.</span>
            <h1 className="text-balance text-4xl font-bold leading-[1.08] tracking-[-0.04em] sm:text-6xl">Vídeos reais da comunidade.</h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-zinc-400 sm:text-lg">Assista aos vídeos publicados no Streamly e compartilhe suas ideias com uma comunidade feita para criadores.</p>
            <Link href="#destaques" className="mt-8 inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-3 text-sm font-semibold shadow-lg shadow-red-900/30 transition hover:bg-red-500">
              Começar a explorar <Icon path="m9 18 6-6-6-6" className="size-4 rotate-90" />
            </Link>
          </div>
        </section>

        <form action="/" className="mt-6 flex items-center md:hidden">
          <label className="flex h-11 flex-1 items-center gap-3 rounded-l-full border border-white/10 bg-white/[0.035] px-5 focus-within:border-red-500/60">
            <Icon path="m21 21-4.3-4.3m2.3-5.2a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z" className="size-4 text-zinc-500" />
            <input name="q" defaultValue={searchTerm} className="w-full bg-transparent text-sm outline-none placeholder:text-zinc-600" placeholder="Pesquisar vídeos" />
          </label>
          <button type="submit" className="grid h-11 w-14 place-items-center rounded-r-full border border-l-0 border-white/10 bg-white/[0.06] text-zinc-300" aria-label="Pesquisar">
            <Icon path="m21 21-4.3-4.3m2.3-5.2a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z" className="size-4" />
          </button>
        </form>

        <nav className="no-scrollbar mt-8 flex gap-2 overflow-x-auto pb-2" aria-label="Categorias">
          {categories.map((category) => {
            const active = category === "Tudo" ? !searchTerm : searchTerm.toLowerCase() === category.toLowerCase();
            return (
              <Link key={category} href={searchHref(category)} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${active ? "bg-white text-zinc-950" : "bg-white/[0.06] text-zinc-300 hover:bg-white/10"}`}>
                {category}
              </Link>
            );
          })}
        </nav>

        <section id="destaques" className="mt-9 scroll-mt-28">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-400">{searchTerm ? "Resultado da busca" : "Em alta agora"}</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight">{searchTerm ? `Vídeos sobre “${searchTerm}”` : "Vídeos em destaque"}</h2>
            </div>
            {searchTerm && <Link href="/" className="text-sm font-medium text-zinc-400 hover:text-white">Limpar busca</Link>}
          </div>

          {error ? (
            <p role="alert" className="rounded-2xl border border-red-400/15 bg-red-500/8 px-5 py-4 text-sm text-red-300">Não foi possível carregar os vídeos agora.</p>
          ) : videos.length === 0 ? (
            <section className="grid min-h-80 place-items-center rounded-[2rem] border border-dashed border-white/12 bg-white/[0.02] px-5 text-center">
              <div>
                <span className="mx-auto grid size-14 place-items-center rounded-full bg-white/5 text-zinc-500"><Icon path="m9 8 7 4-7 4V8ZM4 5h16v14H4V5Z" className="size-7" /></span>
                <h3 className="mt-5 text-xl font-semibold">{searchTerm ? "Nenhum vídeo encontrado" : "Nenhum vídeo público ainda"}</h3>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-zinc-500">{searchTerm ? "Tente buscar por outro título ou limpe o filtro." : "Publique o primeiro vídeo para a home ganhar vida."}</p>
                <Link href="/studio/videos/novo" className="mt-6 inline-flex rounded-full bg-white px-5 py-3 text-sm font-semibold text-zinc-950 hover:bg-zinc-200">Publicar vídeo</Link>
              </div>
            </section>
          ) : (
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {videos.map((video) => {
                const thumbnailUrl = video.thumbnail_path
                  ? supabase.storage.from("thumbnails").getPublicUrl(video.thumbnail_path).data.publicUrl
                  : null;
                const duration = formatDuration(video.duration_seconds);
                const channel = profileFromRelation(video);
                const channelName = channel?.display_name ?? "Canal Streamly";
                const username = channel?.username;
                const avatarLetter = channelName.charAt(0).toUpperCase();

                return (
                  <Link key={video.id} href={`/videos/${video.id}`} className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500">
                    <article>
                      <div className="relative grid aspect-video place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-zinc-800 to-zinc-950 bg-cover bg-center" style={thumbnailUrl ? { backgroundImage: `linear-gradient(rgba(0,0,0,.08),rgba(0,0,0,.25)),url(${thumbnailUrl})` } : undefined}>
                        {!thumbnailUrl && <Icon path="m9 8 7 4-7 4V8Z" className="size-12 text-zinc-700" />}
                        {duration && <span className="absolute bottom-3 right-3 rounded-md bg-black/75 px-1.5 py-0.5 text-xs font-medium">{duration}</span>}
                        <span className="absolute inset-0 grid place-items-center opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100"><span className="grid size-13 place-items-center rounded-full bg-white text-zinc-950 shadow-xl"><svg viewBox="0 0 24 24" className="ml-0.5 size-6 fill-current"><path d="m9 7 8 5-8 5V7Z" /></svg></span></span>
                      </div>
                      <div className="mt-4 flex gap-3">
                        <div className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-red-500 to-fuchsia-700 text-sm font-bold text-white ring-2 ring-white/10">{avatarLetter}</div>
                        <div>
                          <h3 className="line-clamp-2 font-semibold leading-snug group-hover:text-red-300">{video.title}</h3>
                          <p className="mt-1 text-sm text-zinc-500">{channelName}{username ? ` · @${username}` : ""}</p>
                          <p className="text-sm text-zinc-600">{formatViews(video.view_count)} visualizações · {formatPublishedDate(video.published_at ?? video.created_at)}</p>
                        </div>
                      </div>
                    </article>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
