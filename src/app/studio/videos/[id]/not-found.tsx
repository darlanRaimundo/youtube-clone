import Link from "next/link";

export default function VideoNotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#08090b] px-5 text-center text-zinc-100">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-400">Vídeo não encontrado</p>
        <h1 className="mt-3 text-3xl font-bold">Este vídeo não existe ou não pertence ao seu canal.</h1>
        <Link href="/studio/videos" className="mt-7 inline-flex rounded-full bg-white px-5 py-3 text-sm font-semibold text-zinc-950 hover:bg-zinc-200">Voltar para meus vídeos</Link>
      </div>
    </main>
  );
}
