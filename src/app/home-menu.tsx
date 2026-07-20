"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

function Icon({ path, className = "size-5" }: { path: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={path} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const primaryLinks = [
  { href: "/", label: "Início", icon: "M3 10.5 12 3l9 7.5M5 9.5V21h14V9.5M9 21v-6h6v6" },
  { href: "/#destaques", label: "Explorar", icon: "M10.5 13.5 8 16l2.5-6.5L17 7l-2.5 6.5L8 16" },
  { href: "/studio/videos", label: "Meus vídeos", icon: "M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-11ZM10 9l5 3-5 3V9Z" },
  { href: "/studio/videos/novo", label: "Publicar", icon: "M12 5v14M5 12h14" },
];

type HomeMenuProps = {
  authenticated: boolean;
};

export function HomeMenu({ authenticated }: HomeMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    window.addEventListener("keydown", closeOnEscape);

    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  function closeMenu() {
    setIsOpen(false);
  }

  return (
    <>
      <button
        type="button"
        className="rounded-full p-2 text-zinc-400 transition hover:bg-white/8 hover:text-white"
        aria-label={isOpen ? "Fechar menu" : "Abrir menu"}
        aria-controls="main-menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
      >
        <Icon path={isOpen ? "M6 6l12 12M18 6 6 18" : "M4 7h16M4 12h16M4 17h16"} />
      </button>

      <div
        className={`fixed inset-0 z-40 bg-black/55 backdrop-blur-sm transition-opacity ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden="true"
        onClick={closeMenu}
      />

      <aside
        id="main-menu"
        className={`fixed left-0 top-0 z-50 flex h-dvh w-[min(20rem,calc(100vw-2rem))] flex-col border-r border-white/10 bg-[#08090b] px-5 py-5 shadow-2xl shadow-black/60 transition-transform duration-200 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 font-bold tracking-tight" onClick={closeMenu}>
            <span className="grid size-9 place-items-center rounded-xl bg-red-600 shadow-lg shadow-red-600/20">
              <svg viewBox="0 0 24 24" className="size-5 fill-white" aria-hidden="true">
                <path d="m9 7 8 5-8 5V7Z" />
              </svg>
            </span>
            <span className="text-lg text-white">Streamly</span>
          </Link>
          <button
            type="button"
            className="rounded-full p-2 text-zinc-400 transition hover:bg-white/8 hover:text-white"
            aria-label="Fechar menu"
            onClick={closeMenu}
          >
            <Icon path="M6 6l12 12M18 6 6 18" />
          </button>
        </div>

        <nav className="mt-8 space-y-1" aria-label="Menu principal">
          {primaryLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-zinc-300 transition hover:bg-white/8 hover:text-white"
              onClick={closeMenu}
            >
              <Icon path={item.icon} className="size-5 text-zinc-500" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mt-auto border-t border-white/10 pt-5">
          {authenticated ? (
            <Link
              href="/studio/videos/novo"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-500"
              onClick={closeMenu}
            >
              <Icon path="M12 5v14M5 12h14" className="size-4" />
              Enviar vídeo
            </Link>
          ) : (
            <div className="grid gap-2">
              <Link
                href="/login"
                className="rounded-full border border-white/10 px-4 py-3 text-center text-sm font-semibold text-zinc-200 transition hover:bg-white/8"
                onClick={closeMenu}
              >
                Entrar
              </Link>
              <Link
                href="/cadastro"
                className="rounded-full bg-white px-4 py-3 text-center text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200"
                onClick={closeMenu}
              >
                Criar conta
              </Link>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
