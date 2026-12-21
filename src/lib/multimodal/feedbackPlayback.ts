// Schedule each mono s16le chunk on the same clock, including across TTS sections.
export function feedbackPlayback(onState: (state: "playing" | "paused") => void) {
  let context: AudioContext | undefined;
  let tail: number | undefined;
  let next = 0;
  let last = Promise.resolve();
  let unavailable = false;

  function report() {
    if (context) onState(context.state === "running" ? "playing" : "paused");
  }
  function close() {
    if (context) {
      context.onstatechange = null;
      void context.close();
      context = undefined;
    }
  }
  return {
    close,
    get started() { return next > 0; },
    toggle() {
      if (!context) return;
      if (context.state === "running") void context.suspend();
      else void context.resume();
    },
    append(bytes: Uint8Array, rate: number) {
      if (unavailable || !bytes.length) return;
      if (tail !== undefined) {
        const joined = new Uint8Array(bytes.length + 1);
        joined[0] = tail;
        joined.set(bytes, 1);
        bytes = joined;
      }
      tail = bytes.length % 2 ? bytes.at(-1) : undefined;
      if (bytes.length < 2) return;
      try {
        if (!context) {
          context = new AudioContext();
          context.onstatechange = report;
          void context.resume().catch(report);
          report();
        }
        const buffer = context.createBuffer(1, Math.floor(bytes.length / 2), rate);
        const samples = buffer.getChannelData(0);
        const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
        for (let i = 0; i < samples.length; i++) samples[i] = view.getInt16(i * 2, true) / 32768;
        const source = context.createBufferSource();
        source.buffer = buffer;
        source.connect(context.destination);
        last = new Promise<void>(resolve => { source.onended = () => resolve(); });
        const start = Math.max(next, context.currentTime + 0.015);
        source.start(start);
        next = start + buffer.duration;
      } catch {
        unavailable = true;
        close();
      }
    },
    async finish() {
      if (!context) return false;
      await last;
      close();
      return true;
    },
  };
}
