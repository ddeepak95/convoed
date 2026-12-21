/** Gemini takes one complete utterance per request. Other fallback providers
 * can start speaking while the tutor is still writing its reply. */
export function bufferTurnSpeech(
  providerId: string,
  synthesize: (text: string, continuing: boolean) => Promise<void>,
) {
  let pending = "";
  async function flush(continuing: boolean) {
    const text = pending.trim();
    pending = "";
    if (text) await synthesize(text, continuing);
  }

  return {
    async append(delta: string) {
      pending += delta;
      if (providerId === "google") return;
      const text = pending.trim();
      const sentence = /[!?。！？।؟]["')\]]?$/.test(text) ||
        (/\.\s+$/.test(pending) && !/\b(?:Mr|Mrs|Dr|Ms|Prof|[A-Z])\.$/i.test(text));
      const phrase = text.length >= 42 && /[,;:，،]$/.test(text);
      if (sentence || phrase || (text.length >= 90 && /\s$/.test(pending))) await flush(true);
    },
    finish: () => flush(false),
  };
}
