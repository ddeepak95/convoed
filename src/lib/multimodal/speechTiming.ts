/** Local diagnostics only. Keep clocks separate across the browser and server. */
export function speechTiming() {
  if (process.env.NODE_ENV !== "development") return undefined;
  const start = performance.now();
  const marks: Record<string, number> = {};
  return {
    mark(stage: string) {
      marks[stage] ??= Math.round(performance.now() - start);
    },
    snapshot: () => ({ ...marks }),
  };
}

const byModel = new Map<string, number[]>();

/** Last 100 spoken turns per configuration, local to the development page. */
export function playbackPercentiles(models: string, elapsedMs: number) {
  const samples = byModel.get(models) ?? [];
  samples.push(Math.round(elapsedMs));
  if (samples.length > 100) samples.shift();
  byModel.set(models, samples);
  const sorted = [...samples].sort((a, b) => a - b);
  const percentile = (p: number) => sorted[Math.ceil(p * sorted.length) - 1];
  return { models, count: samples.length, p50: percentile(.5), p95: percentile(.95) };
}

export type SpeechTiming = ReturnType<typeof speechTiming>;


/** Differences use one clock at a time. Server phases are nested in the turn request. */
export function speechIntervals(browser: Record<string, number>, server: Record<string, number> = {}) {
  const rows: Record<string, number> = {};
  function phase(name: string, clock: Record<string, number>, from: string, to: string) {
    if (clock[from] != null && clock[to] != null) rows[name] = clock[to] - clock[from];
  }
  phase("Start to attempt ready", { start: 0, ...browser }, "start", "attemptReady");
  phase("Start to first text", { start: 0, ...browser }, "start", "firstTextReceived");
  phase("Start to first text frame", { start: 0, ...browser }, "start", "firstTextFrame");
  phase("Conversation reset", browser, "resetStart", "resetEnd");
  phase("Transcription round trip", browser, "sttRequest", "sttResponse");
  phase("Server setup after submission", { start: server.submitted ?? 0, ...server }, "start", "llmStart");
  phase("LLM to first speech", server, "llmStart", "firstSpeech");
  phase("Transcript persistence and dispatch", server, "firstSpeech", "firstTextEnqueued");
  phase("TTS metering", server, "synthesisStart", "meteringReady");
  phase("Capacity check and queue", server, "meteringReady", "capacityGranted");
  phase("WebSocket connection", server, "capacityGranted", "socketOpen");
  phase("First text sent to first audio", server, "firstTextSent", "firstAudioReceived");
  phase("Browser audio scheduling", browser, "firstAudioReceived", "playbackScheduled");
  if (browser.playbackScheduled != null) rows["Total to scheduled playback"] = browser.playbackScheduled;
  return rows;
}
