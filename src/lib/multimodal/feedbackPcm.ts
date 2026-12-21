import { pcmToWavArrayBuffer } from "@/lib/konvo-voice/speech/audioBufferToWav";

export const feedbackRate = 24000;
export type PcmListener = (bytes: Uint8Array, sampleRate: number) => void;

// The model can start speaking while the assessment is being saved. Likewise,
// the HTTP response can arrive before React mounts the player.
export function feedbackPcm() {
  const chunks: Uint8Array[] = [];
  const listeners = new Set<PcmListener>();
  const wav = Promise.withResolvers<ArrayBuffer | null>();
  let length = 0;
  let done = false;
  return {
    complete: wav.promise,
    subscribe(listener: PcmListener) {
      for (const bytes of chunks) listener(bytes, feedbackRate);
      if (!done) listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    push(bytes: Uint8Array) {
      if (done || !bytes.length) return;
      chunks.push(bytes);
      length += bytes.length;
      for (const listener of listeners) listener(bytes, feedbackRate);
    },
    finish(success: boolean) {
      if (done) return;
      done = true;
      listeners.clear();
      if (!success || !length || length % 2) return wav.resolve(null);
      const pcm = new Uint8Array(length);
      let offset = 0;
      for (const chunk of chunks) {
        pcm.set(chunk, offset);
        offset += chunk.length;
      }
      wav.resolve(pcmToWavArrayBuffer(pcm, feedbackRate));
    },
  };
}
export type FeedbackPcm = ReturnType<typeof feedbackPcm>;
