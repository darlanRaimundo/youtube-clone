"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Upload } from "tus-js-client";

import { createClient } from "@/lib/supabase/client";

const MAX_VIDEO_SIZE = 500 * 1024 * 1024;
const MAX_THUMBNAIL_SIZE = 5 * 1024 * 1024;
const VIDEO_TYPES = ["video/mp4", "video/webm"];
const THUMBNAIL_TYPES = ["image/jpeg", "image/png", "image/webp"];

type UploadState = {
  status: "idle" | "uploading" | "error";
  message?: string;
  progress: number;
  stage?: string;
};

const initialState: UploadState = { status: "idle", progress: 0 };

function extensionFor(contentType: string) {
  const extensions: Record<string, string> = {
    "video/mp4": "mp4",
    "video/webm": "webm",
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };
  return extensions[contentType];
}

function resumableEndpoint(supabaseUrl: string) {
  const endpoint = new URL(supabaseUrl);
  if (endpoint.hostname.endsWith(".supabase.co") && !endpoint.hostname.includes(".storage.")) {
    endpoint.hostname = endpoint.hostname.replace(".supabase.co", ".storage.supabase.co");
  }
  endpoint.pathname = "/storage/v1/upload/resumable";
  endpoint.search = "";
  return endpoint.toString();
}

function getVideoDuration(file: File) {
  return new Promise<number>((resolve) => {
    const video = document.createElement("video");
    const objectUrl = URL.createObjectURL(file);
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      const duration = Number.isFinite(video.duration) ? Math.round(video.duration) : 0;
      URL.revokeObjectURL(objectUrl);
      resolve(duration);
    };
    video.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(0);
    };
    video.src = objectUrl;
  });
}

function uploadVideoResumably({
  file,
  path,
  accessToken,
  supabaseUrl,
  onProgress,
  onUploadCreated,
}: {
  file: File;
  path: string;
  accessToken: string;
  supabaseUrl: string;
  onProgress: (percentage: number) => void;
  onUploadCreated: (upload: Upload) => void;
}) {
  return new Promise<void>((resolve, reject) => {
    const upload = new Upload(file, {
      endpoint: resumableEndpoint(supabaseUrl),
      retryDelays: [0, 3000, 5000, 10000, 20000],
      headers: { authorization: `Bearer ${accessToken}` },
      uploadDataDuringCreation: true,
      removeFingerprintOnSuccess: true,
      chunkSize: 6 * 1024 * 1024,
      metadata: {
        bucketName: "videos",
        objectName: path,
        contentType: file.type,
        cacheControl: "3600",
      },
      onError: reject,
      onProgress(bytesUploaded, bytesTotal) {
        onProgress(Math.round((bytesUploaded / bytesTotal) * 100));
      },
      onSuccess: () => resolve(),
    });

    onUploadCreated(upload);
    void upload.findPreviousUploads().then((previousUploads) => {
      if (previousUploads.length > 0) upload.resumeFromPreviousUpload(previousUploads[0]);
      upload.start();
    }).catch(reject);
  });
}

export function UploadVideoForm({ userId }: { userId: string }) {
  const router = useRouter();
  const activeUpload = useRef<Upload | null>(null);
  const cancelRequested = useRef(false);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [state, setState] = useState<UploadState>(initialState);
  const videoPreview = useMemo(() => videoFile ? URL.createObjectURL(videoFile) : null, [videoFile]);
  const thumbnailPreview = useMemo(() => thumbnailFile ? URL.createObjectURL(thumbnailFile) : null, [thumbnailFile]);

  useEffect(() => () => {
    if (videoPreview) URL.revokeObjectURL(videoPreview);
    if (thumbnailPreview) URL.revokeObjectURL(thumbnailPreview);
  }, [videoPreview, thumbnailPreview]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    cancelRequested.current = false;
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title") ?? "").trim();
    const description = String(form.get("description") ?? "").trim();
    const isPublic = form.get("visibility") === "public";

    if (title.length < 1 || title.length > 120) {
      setState({ status: "error", progress: 0, message: "O título deve ter entre 1 e 120 caracteres." });
      return;
    }
    if (description.length > 5000) {
      setState({ status: "error", progress: 0, message: "A descrição pode ter no máximo 5.000 caracteres." });
      return;
    }
    if (!videoFile) {
      setState({ status: "error", progress: 0, message: "Selecione um vídeo para publicar." });
      return;
    }
    if (!VIDEO_TYPES.includes(videoFile.type) || videoFile.size > MAX_VIDEO_SIZE) {
      setState({ status: "error", progress: 0, message: "Use um vídeo MP4 ou WebM de até 500 MB." });
      return;
    }
    if (thumbnailFile && (!THUMBNAIL_TYPES.includes(thumbnailFile.type) || thumbnailFile.size > MAX_THUMBNAIL_SIZE)) {
      setState({ status: "error", progress: 0, message: "Use uma capa JPG, PNG ou WebP de até 5 MB." });
      return;
    }

    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      router.push("/login?next=/studio/videos/novo");
      return;
    }

    const videoId = crypto.randomUUID();
    const videoPath = `${userId}/${videoId}.${extensionFor(videoFile.type)}`;
    const thumbnailPath = thumbnailFile
      ? `${userId}/${videoId}.${extensionFor(thumbnailFile.type)}`
      : null;
    const uploaded: Array<{ bucket: string; path: string }> = [];

    try {
      setState({ status: "uploading", progress: 0, stage: "Enviando vídeo..." });
      await uploadVideoResumably({
        file: videoFile,
        path: videoPath,
        accessToken: session.access_token,
        supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL!,
        onProgress: (progress) => setState({ status: "uploading", progress, stage: "Enviando vídeo..." }),
        onUploadCreated: (upload) => { activeUpload.current = upload; },
      });
      uploaded.push({ bucket: "videos", path: videoPath });
      activeUpload.current = null;

      if (thumbnailFile && thumbnailPath) {
        setState({ status: "uploading", progress: 100, stage: "Enviando capa..." });
        const { error: thumbnailError } = await supabase.storage
          .from("thumbnails")
          .upload(thumbnailPath, thumbnailFile, {
            cacheControl: "3600",
            contentType: thumbnailFile.type,
            upsert: false,
          });
        if (thumbnailError) throw thumbnailError;
        uploaded.push({ bucket: "thumbnails", path: thumbnailPath });
      }

      setState({ status: "uploading", progress: 100, stage: "Publicando vídeo..." });
      const duration = await getVideoDuration(videoFile);
      const { error: insertError } = await supabase.from("videos").insert({
        id: videoId,
        owner_id: userId,
        title,
        description,
        video_path: videoPath,
        thumbnail_path: thumbnailPath,
        duration_seconds: duration,
        status: "published",
        is_public: isPublic,
        published_at: new Date().toISOString(),
      });
      if (insertError) throw insertError;

      router.push("/studio/videos?enviado=1");
      router.refresh();
    } catch (error) {
      await Promise.all(
        uploaded.map(({ bucket, path }) => supabase.storage.from(bucket).remove([path])),
      );
      activeUpload.current = null;
      if (cancelRequested.current) {
        cancelRequested.current = false;
        setState(initialState);
        return;
      }
      setState({
        status: "error",
        progress: 0,
        message: error instanceof Error && error.message.includes("maximum allowed size")
          ? "O arquivo ultrapassa o limite configurado no Supabase Storage."
          : "Não foi possível publicar o vídeo. Verifique sua conexão e tente novamente.",
      });
    }
  }

  async function cancelUpload() {
    cancelRequested.current = true;
    if (activeUpload.current) await activeUpload.current.abort(true);
    activeUpload.current = null;
    setState(initialState);
  }

  const uploading = state.status === "uploading";

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-[1.1fr_.9fr]">
      <div className="space-y-6">
        <div>
          <label htmlFor="title" className="mb-2 block text-sm font-medium text-zinc-300">Título</label>
          <input id="title" name="title" required maxLength={120} disabled={uploading} placeholder="Dê um título ao seu vídeo" className="auth-input" />
        </div>

        <div>
          <label htmlFor="description" className="mb-2 block text-sm font-medium text-zinc-300">Descrição</label>
          <textarea id="description" name="description" maxLength={5000} rows={7} disabled={uploading} placeholder="Conte aos espectadores sobre o vídeo" className="auth-input min-h-40 resize-y py-3" />
        </div>

        <fieldset disabled={uploading}>
          <legend className="mb-3 text-sm font-medium text-zinc-300">Visibilidade</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex cursor-pointer gap-3 rounded-2xl border border-white/10 bg-white/[0.025] p-4 has-checked:border-red-500/60 has-checked:bg-red-500/5">
              <input type="radio" name="visibility" value="public" defaultChecked className="mt-1 accent-red-600" />
              <span><strong className="block text-sm text-zinc-200">Público</strong><span className="mt-1 block text-xs leading-5 text-zinc-500">Qualquer pessoa poderá assistir.</span></span>
            </label>
            <label className="flex cursor-pointer gap-3 rounded-2xl border border-white/10 bg-white/[0.025] p-4 has-checked:border-red-500/60 has-checked:bg-red-500/5">
              <input type="radio" name="visibility" value="private" className="mt-1 accent-red-600" />
              <span><strong className="block text-sm text-zinc-200">Privado</strong><span className="mt-1 block text-xs leading-5 text-zinc-500">Somente você poderá acessar.</span></span>
            </label>
          </div>
        </fieldset>
      </div>

      <div className="space-y-5">
        <div>
          <label htmlFor="video" className="mb-2 block text-sm font-medium text-zinc-300">Arquivo do vídeo</label>
          <label htmlFor="video" className="group grid min-h-64 cursor-pointer place-items-center overflow-hidden rounded-2xl border border-dashed border-white/15 bg-black/20 transition hover:border-red-500/50 hover:bg-white/[0.025]">
            {videoPreview ? (
              <video src={videoPreview} controls className="aspect-video w-full bg-black object-contain" />
            ) : (
              <span className="px-6 text-center">
                <span className="mx-auto grid size-12 place-items-center rounded-full bg-white/5 text-zinc-400 group-hover:text-red-400"><svg viewBox="0 0 24 24" className="size-6" fill="none"><path d="M12 16V5m0 0L8 9m4-4 4 4M5 15v3a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
                <strong className="mt-4 block text-sm text-zinc-200">Selecionar vídeo</strong>
                <span className="mt-1 block text-xs text-zinc-500">MP4 ou WebM · máximo 500 MB</span>
              </span>
            )}
          </label>
          <input id="video" type="file" accept="video/mp4,video/webm" required disabled={uploading} onChange={(event) => setVideoFile(event.target.files?.[0] ?? null)} className="sr-only" />
          {videoFile && <p className="mt-2 truncate text-xs text-zinc-500">{videoFile.name} · {(videoFile.size / 1024 / 1024).toFixed(1)} MB</p>}
        </div>

        <div>
          <label htmlFor="thumbnail" className="mb-2 block text-sm font-medium text-zinc-300">Capa <span className="font-normal text-zinc-600">(opcional)</span></label>
          <label htmlFor="thumbnail" className="flex min-h-28 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-dashed border-white/15 bg-black/20 bg-cover bg-center px-5 text-center transition hover:border-red-500/50" style={thumbnailPreview ? { backgroundImage: `linear-gradient(rgba(0,0,0,.25),rgba(0,0,0,.25)),url(${thumbnailPreview})` } : undefined}>
            <span className="rounded-full bg-black/60 px-3 py-2 text-xs font-medium text-zinc-300 backdrop-blur">{thumbnailFile ? "Trocar capa" : "Selecionar JPG, PNG ou WebP"}</span>
          </label>
          <input id="thumbnail" type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={(event) => setThumbnailFile(event.target.files?.[0] ?? null)} className="sr-only" />
        </div>

        {uploading && (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4" aria-live="polite">
            <div className="flex justify-between text-xs"><span className="text-zinc-300">{state.stage}</span><span className="font-semibold text-red-400">{state.progress}%</span></div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/8"><div className="h-full rounded-full bg-red-600 transition-[width]" style={{ width: `${state.progress}%` }} /></div>
          </div>
        )}

        {state.status === "error" && <p role="alert" className="rounded-xl border border-red-400/15 bg-red-500/8 px-4 py-3 text-sm leading-6 text-red-300">{state.message}</p>}

        <div className="flex gap-3">
          {uploading && <button type="button" onClick={cancelUpload} className="h-12 rounded-full border border-white/10 px-5 text-sm font-medium text-zinc-300 hover:bg-white/5">Cancelar</button>}
          <button type="submit" disabled={uploading} className="h-12 flex-1 rounded-full bg-red-600 px-5 text-sm font-semibold text-white shadow-lg shadow-red-950/30 transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60">{uploading ? "Publicando..." : "Publicar vídeo"}</button>
        </div>
      </div>
    </form>
  );
}
