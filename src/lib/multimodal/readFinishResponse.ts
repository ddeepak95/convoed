import type { SubmissionAttempt } from "@/types/submission";
import { feedbackPcm, type FeedbackPcm } from "./feedbackPcm";

interface FinishResult {
  attempt: SubmissionAttempt;
  reopened?: boolean;
  nativeAudio?: Promise<Blob | null>;
  nativePcm?: FeedbackPcm;
}

// Read the JSON line without decoding any following binary audio as UTF-8.
export async function readFinishResponse(response: Response): Promise<FinishResult> {
  if (!response.headers.get("content-type")?.startsWith("application/x-feedback-audio")) {
    return response.json();
  }
  const reader = response.body!.getReader();
  const decoder = new TextDecoder();
  let line = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) throw new Error("Missing assessment");
    const end = value.indexOf(10);
    if (end < 0) {
      line += decoder.decode(value, { stream: true });
      continue;
    }
    const result: FinishResult = JSON.parse(line + decoder.decode(value.subarray(0, end)));
    if (response.headers.get("content-type")?.includes("format=pcm16")) {
      const pcm = result.nativePcm = feedbackPcm();
      result.nativeAudio = pcm.complete.then(wav => wav ? new Blob([wav], {type: "audio/wav"}) : null);
      void (async () => {
        // PCM has an even byte count. Keep any odd tail until we can tell
        // whether it is a split sample or the final completion flag.
        let bytes: Uint8Array = value.slice(end + 1);
        while (true) {
          const aligned = bytes.length - bytes.length % 2;
          pcm.push(bytes.subarray(0, aligned));
          const tail = bytes.subarray(aligned);
          const part = await reader.read();
          if (part.done) {
            pcm.finish(tail[0] === 1);
            return;
          }
          if (!tail.length) bytes = part.value;
          else {
            bytes = new Uint8Array(part.value.length + 1);
            bytes[0] = tail[0];
            bytes.set(part.value, 1);
          }
        }
      })().catch(() => pcm.finish(false));
      return result;
    }
    result.nativeAudio = (async () => {
      const chunks = [value.slice(end + 1)];
      while (true) {
        const part = await reader.read();
        if (part.done) break;
        chunks.push(part.value.slice());
      }
      const blob = new Blob(chunks, { type: "audio/wav" });
      return blob.size > 44 ? blob : null;
    })().catch(() => null);
    return result;
  }
}
