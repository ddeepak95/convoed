import "server-only";
import type { FeedbackPcm } from "@/lib/multimodal/feedbackPcm";
import { createHash, randomUUID } from "node:crypto";
import { after } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";

export const feedbackBucket = "feedback-audio";
export function narrativeHash(text: string) {
  return createHash("sha256").update(text.trim()).digest("hex");
}

async function saveAudio(db: SupabaseClient, attemptId: string, text: string, bytes: Uint8Array) {
  const path = attemptId + "/" + randomUUID() + ".wav";
  const bucket = db.storage.from(feedbackBucket);
  const { error } = await bucket.upload(path, bytes, { contentType: "audio/wav" });
  if (error) throw error;
  const saved = await db.from("submission_attempts")
    .update({ feedback_audio: {
      path, duration: (bytes.byteLength - 44) / 48000, hash: narrativeHash(text),
    } })
    .eq("id", attemptId).eq("feedback", text).eq("stale", false)
    .select("id").maybeSingle();
  if (!saved.data || saved.error) {
    await bucket.remove([path]);
    if (saved.error) throw saved.error;
  }
}

// Send the committed attempt before PCM. Store a complete WAV independently.
export function liveFeedbackResponse(
  db: SupabaseClient, attemptId: string, text: string, result: object,
  audio: FeedbackPcm,
) {
  after(async () => {
    const bytes = await audio.complete;
    if (!bytes) return;
    try {
      await saveAudio(db, attemptId, text, new Uint8Array(bytes));
    } catch {
      console.warn("Unable to persist native feedback audio", attemptId);
    }
  });
  let unsubscribe: (() => void) | undefined;
  let cancelled = false;
  const body = new ReadableStream({
    async start(controller) {
      controller.enqueue(new TextEncoder().encode(JSON.stringify(result) + "\n"));
      unsubscribe = audio.subscribe(bytes => controller.enqueue(bytes));
      const complete = await audio.complete;
      if (cancelled) return;
      // End with one status byte so a failed narration never errors the grade response.
      controller.enqueue(Uint8Array.of(complete ? 1 : 0));
      controller.close();
    },
    cancel() { cancelled = true; unsubscribe?.(); },
  });
  return new Response(body, { headers: {
    "Content-Type": "application/x-feedback-audio; format=pcm16",
    "Cache-Control": "private, no-store, no-transform",
  } });
}
