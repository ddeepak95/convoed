import WebSocket from "ws";
import type { ProviderId } from "@/lib/ai/catalog/types";
import { toProviderLanguageCode } from "@/lib/locales";
import { toSarvamLanguageCode } from "./sarvam/language";
import type { LiveSttInput, LiveSttProgress } from "../liveTypes";

export interface LiveProvider extends LiveSttInput {
  provider: ProviderId;
  model: string;
  key: string;
  progress: LiveSttProgress;
}

function connection({ provider, key, model, language, supportLanguage }: LiveProvider): { url: URL; headers: Record<string, string> } {
  const base = toProviderLanguageCode(language);
  const hints = [...new Set([language, supportLanguage].filter(Boolean).map(tag =>
    tag === "od" ? "or" : toProviderLanguageCode(tag!)))];
  switch (provider) {
    case "cartesia": {
      const url = new URL("wss://api.cartesia.ai/stt/websocket");
      url.search = new URLSearchParams({ model, cartesia_version: "2026-08-14",
        encoding: "pcm_s16le", sample_rate: "16000" }).toString();
      if (model === "ink-whisper") url.searchParams.set("language", base);
      if (model === "ink-preview") for (const hint of hints) url.searchParams.append("language_hint", hint);
      return { url, headers: { "X-API-Key": key } };
    }
    case "google":
      return { url: new URL("wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent"),
        headers: { "x-goog-api-key": key } };
    case "openai":
      return { url: new URL("wss://api.openai.com/v1/realtime?intent=transcription"),
        headers: { Authorization: "Bearer " + key } };
    case "elevenlabs": {
      const url = new URL("wss://api.elevenlabs.io/v1/speech-to-text/realtime");
      url.search = new URLSearchParams({ model_id: model, audio_format: "pcm_16000", commit_strategy: "manual" }).toString();
      return { url, headers: { "xi-api-key": key } };
    }
    case "sarvam": {
      const legacy = model === "saaras:v3";
      const url = new URL(legacy ? "wss://api.sarvam.ai/speech-to-text/ws" : "wss://api.sarvam.ai/speech-to-text-realtime/ws");
      const code = toSarvamLanguageCode(language);
      url.search = new URLSearchParams({ model, mode: "transcribe", sample_rate: "16000",
        ...(legacy ? { language_code: code, input_audio_codec: "pcm_s16le", flush_signal: "true" }
          : { language_code: supportLanguage ? "auto" : code.replace("od-IN", "or-IN"), endpointing: "manual" }),
      }).toString();
      return { url, headers: { "api-subscription-key": key } };
    }
  }
}

// A single socket belongs to one recording. Only committed segments enter the result.
export async function streamSpeech(input: LiveProvider,
  connect = (url: URL, options: WebSocket.ClientOptions) => new WebSocket(url, options),
): Promise<string> {
  const { provider, model, signal, progress } = input;
  signal.throwIfAborted();
  const { url, headers } = connection(input);
  const socket = connect(url, { headers, handshakeTimeout: 10000 });
  const json = (event: unknown) => socket.send(JSON.stringify(event));
  let finishing = false;
  let started = false;
  let bytes = 0;
  let final = "";
  let lastChunk: Buffer | undefined;
  let timer: NodeJS.Timeout | undefined;
  let quiet: NodeJS.Timeout | undefined;
  const legacy = model === "saaras:v3";
  const segments = new Map<string, string>();
  const completed = new Set<string>();
  const done = Promise.withResolvers<string>();
  function fail() { done.reject(new Error("Live transcription interrupted.")); }
  function finish() { if (finishing) done.resolve(final.trim()); }
  function segment(text: string, committed: boolean, separator = " ") {
    const next = final + (final && text ? separator : "") + text;
    if (committed) final = next;
    input.draft(next);
  }
  function sendEleven(pcm: Buffer, commit: boolean) {
    json({ message_type: "input_audio_chunk", audio_base_64: pcm.toString("base64"), commit, sample_rate: 16000 });
  }
  function write(pcm: Buffer) {
    if (finishing || socket.readyState !== WebSocket.OPEN || socket.bufferedAmount > 512000) return fail();
    switch (provider) {
      case "cartesia": socket.send(pcm); break;
      case "google": json({ realtimeInput: { audio: { data: pcm.toString("base64"), mimeType: "audio/pcm;rate=16000" } } }); break;
      case "openai": json({ type: "input_audio_buffer.append", audio: pcm.toString("base64") }); break;
      case "elevenlabs":
        // Commit on the last actual chunk, without sending duplicate audio.
        if (lastChunk) sendEleven(lastChunk, false);
        lastChunk = pcm;
        break;
      case "sarvam":
        if (legacy) json({ audio: { data: pcm.toString("base64"), sample_rate: 16000, encoding: "pcm_s16le" } });
        else socket.send(pcm);
        break;
    }
    bytes += pcm.length;
    progress.audioMs = Math.round(bytes / (provider === "openai" ? 48 : 32));
  }
  function end() {
    if (finishing) return;
    finishing = true;
    timer = setTimeout(fail, 15000);
    if (!bytes) return finish();
    switch (provider) {
      case "cartesia": socket.send("finalize"); break;
      case "google": json({ realtimeInput: { activityEnd: {} } }); break;
      case "openai": json({ type: "input_audio_buffer.commit" }); break;
      case "elevenlabs": if (lastChunk) sendEleven(lastChunk, true); break;
      case "sarvam":
        if (legacy) {
          json({ type: "flush" });
          // Legacy flush has no end acknowledgement when silence follows a final.
          quiet = setTimeout(final ? finish : fail, 4000);
        } else {
          json({ event: "speech_end" });
          json({ event: "end" });
        }
        break;
    }
  }
  function ready() {
    if (started || signal.aborted) return;
    started = true;
    clearTimeout(timer);
    input.ready({ write, finish: end });
  }
  signal.addEventListener("abort", fail, { once: true });
  timer = setTimeout(fail, 15000);
  socket.on("error", fail);
  socket.on("close", fail);
  socket.once("open", () => {
    if (provider === "google") {
      json({ setup: { model: "models/" + model, generationConfig: { responseModalities: ["TEXT"] },
        realtimeInputConfig: { automaticActivityDetection: { disabled: true } },
        inputAudioTranscription: { languageCodes: [] } } });
    } else if (provider === "openai") {
      const mini = model === "gpt-4o-mini-transcribe";
      json({ type: "session.update", session: { type: "transcription", audio: { input: {
        format: { type: "audio/pcm", rate: 24000 }, transcription: { model },
        turn_detection: mini ? { type: "server_vad", create_response: false } : null,
      } } } });
    } else if (provider === "cartesia" || legacy) ready();
  });
  let lastItem: string | undefined;
  let endAcknowledged = false;
  function finishOpenAI() {
    if (endAcknowledged && [...segments.keys()].every(id => completed.has(id))) {
      final = [...segments.values()].join(" ");
      finish();
    }
  }
  socket.on("message", data => {
    try {
      const event = JSON.parse(data.toString());
      const kind = event.type ?? event.message_type ?? event.event;
      progress.providerRequestId ??= event.request_id ?? event.session_id ?? event.session?.id;
      if (kind === "error" || event.error || kind?.endsWith("_error") ||
          (provider === "elevenlabs" && ["auth_error", "quota_exceeded", "rate_limited", "session_time_limit_exceeded"].includes(kind))) {
        if (provider === "openai" && finishing && event.error?.code === "input_audio_buffer_commit_empty") {
          endAcknowledged = true;
          finishOpenAI();
          return;
        }
        return fail();
      }
      switch (provider) {
        case "cartesia":
          if (kind === "transcript") segment(event.text ?? "", event.is_final === true, "");
          if (kind === "flush_done" && finishing) { socket.send("close"); finish(); }
          break;
        case "google": {
          if (event.setupComplete) {
            json({ realtimeInput: { activityStart: {} } });
            ready();
          }
          const content = event.serverContent;
          if (content?.interimInputTranscription) segment(content.interimInputTranscription.text ?? "", false);
          if (content?.inputTranscription) segment(content.inputTranscription.text ?? "", true);
          if (event.usageMetadata?.promptTokenCount != null) {
            progress.providerTokens = { audio: event.usageMetadata.promptTokenCount,
              output: event.usageMetadata.responseTokenCount ?? event.usageMetadata.candidatesTokenCount ?? 0 };
          }
          if (content?.turnComplete || content?.generationComplete) finish();
          break;
        }
        case "elevenlabs":
          if (kind === "session_started") ready();
          if (kind === "partial_transcript") segment(event.text ?? "", false);
          if (kind === "committed_transcript") { segment(event.text ?? "", true); finish(); }
          break;
        case "sarvam":
          if (kind === "session.begin") { json({ event: "speech_start" }); ready(); }
          if (kind === "transcript.partial") segment(event.text ?? "", false);
          if (kind === "transcript.final") segment(event.text ?? "", true);
          if (kind === "session.end") {
            if (Number.isFinite(event.audio_duration_s)) {
              progress.audioMs = Math.round(event.audio_duration_s * 1000);
              progress.source = "provider";
            }
            finish();
          }
          if (legacy && kind === "data" && typeof event.data?.transcript === "string") {
            segment(event.data.transcript, true);
            if (finishing) { clearTimeout(quiet); quiet = setTimeout(finish, 350); }
          }
          break;
        case "openai": {
          if (kind === "session.updated" || kind === "transcription_session.updated") ready();
          const id = event.item_id;
          if (!id || completed.has(id)) break;
          if (kind === "input_audio_buffer.committed") {
            if (!segments.has(id)) segments.set(id, "");
            lastItem = id;
            if (finishing) endAcknowledged = true;
          }
          if (kind === "conversation.item.input_audio_transcription.failed") return fail();
          if (kind === "conversation.item.input_audio_transcription.delta") {
            segments.set(id, (segments.get(id) ?? "") + event.delta);
            input.draft([...segments.values()].join(" "));
          }
          if (kind === "conversation.item.input_audio_transcription.completed") {
            segments.set(id, event.transcript ?? "");
            completed.add(id);
            input.draft([...segments.values()].join(" "));
            const audio = event.usage?.input_token_details?.audio_tokens;
            if (Number.isFinite(audio) && model === "gpt-4o-mini-transcribe") {
              progress.providerTokens = { audio: (progress.providerTokens?.audio ?? 0) + audio,
                output: (progress.providerTokens?.output ?? 0) + (event.usage.output_tokens ?? 0) };
            }
            if (finishing && !lastItem && model === "gpt-live-transcribe") endAcknowledged = true;
          }
          finishOpenAI();
          break;
        }
      }
    } catch { fail(); }
  });
  try { return await done.promise; }
  finally {
    clearTimeout(timer);
    clearTimeout(quiet);
    signal.removeEventListener("abort", fail);
    socket.close();
  }
}
