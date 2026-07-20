import Link from "next/link";

export default function PublicVideoNotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#08090b] px-5 text-center text-zinc-100">
      <div>
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-white/5 text-zinc-500">
          <svg viewBox="0 0 24 24" className="size-8" fill="none" aria-hidden="true">
            <path d="m9 8 7 4-7 4V8ZM4 5h16v14H4V5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          </svg>
        </span>
        <h1 className="mt-6 text-2xl font-bold">Vídeo indisponível</h1>
        <p className="mt-3 max-w-sm text-sm leading-6 text-zinc-500">Este vídeo não existe ou não está público.</p>
        <Link href="/" className="mt-7 inline-flex rounded-full bg-white px-5 py-3 text-sm font-semibold text-zinc-950 hover:bg-zinc-200">
          Voltar para o início
        </Link>
      </div>
    </main>
  );
}
