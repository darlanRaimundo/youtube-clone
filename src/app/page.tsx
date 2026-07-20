import Link from "next/link";

import { createClient } from "@/lib/supabase/server";

import { signOut } from "./auth/actions";

const categories = ["Tudo", "Música", "Games", "Tecnologia", "Ao vivo", "Design"];

const videos = [
  {
    title: "Construindo uma experiência incrível do zero",
    channel: "Studio Creator",
    meta: "128 mil visualizações · há 2 dias",
    duration: "12:48",
    gradient: "from-violet-600 via-fuchsia-500 to-orange-400",
    tag: "CRIATIVIDADE",
  },
  {
    title: "O setup perfeito para criar em 2026",
    channel: "Tech Lab",
    meta: "84 mil visualizações · há 5 dias",
    duration: "08:21",
    gradient: "from-cyan-500 via-blue-600 to-indigo-950",
    tag: "TECNOLOGIA",
  },
  {
    title: "Uma jornada por paisagens inesquecíveis",
    channel: "Mundo Aberto",
    meta: "302 mil visualizações · há 1 semana",
    duration: "18:06",
    gradient: "from-emerald-400 via-teal-600 to-slate-950",
    tag: "VIAGEM",
  },
];

function Icon({ path, className = "size-5" }: { path: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={path} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default async function Home() {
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

  return (
    <div className="min-h-screen bg-[#08090b] text-zinc-100">
      <header className="sticky top-0 z-20 border-b border-white/8 bg-[#08090b]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-18 max-w-7xl items-center gap-5 px-5 lg:px-8">
          <button className="rounded-full p-2 text-zinc-400 transition hover:bg-white/8 hover:text-white" aria-label="Abrir menu">
            <Icon path="M4 7h16M4 12h16M4 17h16" />
          </button>
          <Link href="/" className="flex items-center gap-2 font-bold tracking-tight">
            <span className="grid size-9 place-items-center rounded-xl bg-red-600 shadow-lg shadow-red-600/20">
              <svg viewBox="0 0 24 24" className="size-5 fill-white" aria-hidden="true"><path d="m9 7 8 5-8 5V7Z" /></svg>
            </span>
            <span className="text-lg">Streamly</span>
          </Link>
          <div className="mx-auto hidden w-full max-w-xl items-center md:flex">
            <label className="flex h-11 flex-1 items-center gap-3 rounded-l-full border border-white/10 bg-white/[0.035] px-5 focus-within:border-red-500/60">
              <Icon path="m21 21-4.3-4.3m2.3-5.2a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z" className="size-4 text-zinc-500" />
              <input className="w-full bg-transparent text-sm outline-none placeholder:text-zinc-600" placeholder="Pesquisar vídeos" />
            </label>
            <button className="grid h-11 w-14 place-items-center rounded-r-full border border-l-0 border-white/10 bg-white/[0.06] text-zinc-300" aria-label="Pesquisar">
              <Icon path="m21 21-4.3-4.3m2.3-5.2a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z" className="size-4" />
            </button>
          </div>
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
            <h1 className="text-balance text-4xl font-bold leading-[1.08] tracking-[-0.04em] sm:text-6xl">Vídeos que merecem ser descobertos.</h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-zinc-400 sm:text-lg">Assista ao que você ama e compartilhe suas ideias com uma comunidade feita para criadores.</p>
            <button className="mt-8 inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-3 text-sm font-semibold shadow-lg shadow-red-900/30 transition hover:bg-red-500">
              Começar a explorar <Icon path="m9 18 6-6-6-6" className="size-4 rotate-90" />
            </button>
          </div>
        </section>

        <nav className="no-scrollbar mt-8 flex gap-2 overflow-x-auto pb-2" aria-label="Categorias">
          {categories.map((category, index) => (
            <button key={category} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${index === 0 ? "bg-white text-zinc-950" : "bg-white/[0.06] text-zinc-300 hover:bg-white/10"}`}>
              {category}
            </button>
          ))}
        </nav>

        <section className="mt-9">
          <div className="mb-5 flex items-end justify-between">
            <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-400">Em alta agora</p><h2 className="mt-1 text-2xl font-bold tracking-tight">Vídeos em destaque</h2></div>
            <button className="text-sm font-medium text-zinc-400 hover:text-white">Ver todos</button>
          </div>
          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {videos.map((video, index) => (
              <article key={video.title} className="group cursor-pointer">
                <div className={`relative aspect-video overflow-hidden rounded-2xl bg-gradient-to-br ${video.gradient}`}>
                  <div className="absolute inset-0 bg-[linear-gradient(135deg,transparent,rgba(0,0,0,.35))]" />
                  <span className="absolute left-4 top-4 rounded-full bg-black/25 px-2.5 py-1 text-[10px] font-bold tracking-widest backdrop-blur-md">{video.tag}</span>
                  <span className="absolute bottom-3 right-3 rounded-md bg-black/75 px-1.5 py-0.5 text-xs font-medium">{video.duration}</span>
                  <span className="absolute inset-0 grid place-items-center opacity-0 transition group-hover:opacity-100"><span className="grid size-13 place-items-center rounded-full bg-white text-zinc-950 shadow-xl"><svg viewBox="0 0 24 24" className="ml-0.5 size-6 fill-current"><path d="m9 7 8 5-8 5V7Z" /></svg></span></span>
                </div>
                <div className="mt-4 flex gap-3">
                  <div className={`grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br ${video.gradient} text-sm font-bold ring-2 ring-white/10`}>{index + 1}</div>
                  <div><h3 className="line-clamp-2 font-semibold leading-snug group-hover:text-red-300">{video.title}</h3><p className="mt-1 text-sm text-zinc-500">{video.channel}</p><p className="text-sm text-zinc-600">{video.meta}</p></div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
