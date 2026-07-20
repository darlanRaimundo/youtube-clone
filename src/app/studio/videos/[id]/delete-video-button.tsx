"use client";

import { useActionState, useEffect, useState } from "react";

import { deleteVideo } from "./actions";
import { initialDeleteVideoState } from "./delete-video-types";

export function DeleteVideoButton({
  videoId,
  title,
}: {
  videoId: string;
  title: string;
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(
    deleteVideo,
    initialDeleteVideoState,
  );

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !pending) setOpen(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, pending]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-full border border-red-500/25 px-5 py-3 text-sm font-medium text-red-400 transition hover:border-red-500/50 hover:bg-red-500/10"
      >
        Apagar vídeo
      </button>

      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/75 px-5 backdrop-blur-sm" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget && !pending) setOpen(false);
        }}>
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-video-title"
            aria-describedby="delete-video-description"
            className="w-full max-w-md rounded-[1.75rem] border border-white/10 bg-[#151619] p-6 shadow-2xl sm:p-8"
          >
            <span className="grid size-12 place-items-center rounded-full bg-red-500/10 text-red-400">
              <svg viewBox="0 0 24 24" className="size-6" fill="none" aria-hidden="true"><path d="M5 7h14m-9 4v5m4-5v5M9 7l1-2h4l1 2m2 0-.7 12H7.7L7 7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            <h2 id="delete-video-title" className="mt-5 text-xl font-bold">Apagar este vídeo?</h2>
            <p id="delete-video-description" className="mt-3 text-sm leading-6 text-zinc-400">
              “{title}” será removido do canal e do armazenamento. Esta ação não pode ser desfeita.
            </p>

            {state.status === "error" && (
              <p role="alert" className="mt-5 rounded-xl border border-red-400/15 bg-red-500/8 px-4 py-3 text-sm text-red-300">{state.message}</p>
            )}

            <form action={formAction} className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <input type="hidden" name="videoId" value={videoId} />
              <button type="button" disabled={pending} onClick={() => setOpen(false)} className="h-11 rounded-full border border-white/10 px-5 text-sm font-medium text-zinc-300 hover:bg-white/5 disabled:opacity-50">Cancelar</button>
              <button type="submit" disabled={pending} className="h-11 rounded-full bg-red-600 px-5 text-sm font-semibold text-white hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60">{pending ? "Apagando..." : "Sim, apagar vídeo"}</button>
            </form>
          </section>
        </div>
      )}
    </>
  );
}
