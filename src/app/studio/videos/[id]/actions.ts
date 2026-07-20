"use server";

import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import type { DeleteVideoState } from "./delete-video-types";

export async function deleteVideo(
  _previousState: DeleteVideoState,
  formData: FormData,
): Promise<DeleteVideoState> {
  const videoId = formData.get("videoId");
  if (typeof videoId !== "string" || !/^[0-9a-f-]{36}$/i.test(videoId)) {
    return { status: "error", message: "Não foi possível identificar o vídeo." };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=/studio/videos/${encodeURIComponent(videoId)}`);

  const { data: video, error: findError } = await supabase
    .from("videos")
    .select("id, video_path, thumbnail_path")
    .eq("id", videoId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (findError || !video) {
    return {
      status: "error",
      message: "O vídeo não existe ou não pertence ao seu canal.",
    };
  }

  const { error: deleteError } = await supabase
    .from("videos")
    .delete()
    .eq("id", video.id)
    .eq("owner_id", user.id);

  if (deleteError) {
    return {
      status: "error",
      message: "Não foi possível apagar o vídeo. Tente novamente.",
    };
  }

  const storageResults = await Promise.all([
    supabase.storage.from("videos").remove([video.video_path]),
    ...(video.thumbnail_path
      ? [supabase.storage.from("thumbnails").remove([video.thumbnail_path])]
      : []),
  ]);
  const cleanupPending = storageResults.some(({ error }) => Boolean(error));

  redirect(`/studio/videos?apagado=1${cleanupPending ? "&limpeza=pendente" : ""}`);
}
