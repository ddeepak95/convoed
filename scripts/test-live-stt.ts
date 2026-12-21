import assert from "node:assert/strict";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import WebSocket, { WebSocketServer } from "ws";
import { CATALOG_MODELS } from "../src/lib/ai/catalog/data";
import { currentRateVersion, resolveRate } from "../src/lib/ai/metering/rates";
import { liveSampleRate } from "../src/lib/konvo-voice/speech/liveTypes";
import { liveRecording } from "../src/lib/konvo-voice/speech/liveRecording";
import { attachRelay } from "../src/lib/konvo-voice/speech/liveRelay";
import { streamSpeech } from "../src/lib/konvo-voice/speech/providers/liveStt";

const models = CATALOG_MODELS.filter(entry => entry.sttDelivery === "stream");

test("live catalog, historical rates and January transition", () => {
  assert.equal(models.length, 9);
  assert.equal(resolveRate("cartesia-ink-2", "audio_second", "v9"), null);
  for (const date of ["2026-12-21", "2027-01-01"]) {
    const version = currentRateVersion(Date.parse(date));
    assert.equal(resolveRate("cartesia-ink-2", "audio_second", version)?.native?.nativeUnitsPerRawUnit, 3);
    assert.equal(resolveRate("cartesia-ink-whisper", "audio_second", version)?.native?.nativeUnitsPerRawUnit, 1);
    assert.deepEqual(resolveRate("cartesia-ink-preview", "audio_second", version),
      resolveRate("cartesia-ink-2", "audio_second", version));
    for (const model of models) {
      assert.ok(resolveRate(model.id, "audio_second", version), model.id);
    }
  }
});

async function listen(t: test.TestContext, attach: (socket: WebSocket) => void) {
  const server = new WebSocketServer({ host: "127.0.0.1", port: 0 });
  t.after(() => {
    for (const socket of server.clients) socket.terminate();
    server.close();
  });
  server.on("connection", attach);
  await once(server, "listening");
  const address = server.address();
  assert.ok(address && typeof address !== "string");
  return "ws://127.0.0.1:" + address.port;
}

for (const entry of models) test(entry.label + " streams once and finalizes on Send", { timeout: 5000 }, async t => {
  const model = entry.apiModelId!;
  const provider = entry.providerId;
  const rate = liveSampleRate(entry.id);
  const frame = Buffer.alloc(rate * 0.16, 7);
  const audio: Buffer[] = [];
  const drafts: string[] = [];
  let connections = 0;
  let finishes = 0;
  const received = Promise.withResolvers<void>();
  const providerUrl = await listen(t, socket => {
    const send = (event: object) => socket.send(JSON.stringify(event));
    if (provider === "elevenlabs") send({ message_type: "session_started" });
    if (model === "saaras:v4") send({ event: "session.begin" });
    socket.on("message", (data, binary) => {
      const raw = data.toString();
      if (raw === "close") return;
      const event = binary || raw === "finalize" ? {} : JSON.parse(raw);
      if (event.setup) send({ setupComplete: {} });
      if (event.type === "session.update") send({ type: "session.updated" });
      const chunk = event.audio?.data ?? event.realtimeInput?.audio?.data ?? event.audio_base_64 ?? event.audio;
      if (binary || chunk) {
        audio.push(binary ? data as Buffer : Buffer.from(chunk, "base64"));
        if (audio.length === 1) {
          if (provider === "cartesia") send({ type: "transcript", is_final: false, text: "draft" });
          if (provider === "google") send({ serverContent: { interimInputTranscription: { text: "draft" } } });
          if (provider === "openai") send({ type: "conversation.item.input_audio_transcription.delta", item_id: "a", delta: "draft" });
          if (provider === "elevenlabs") send({ message_type: "partial_transcript", text: "draft" });
          if (model === "saaras:v4") send({ event: "transcript.partial", text: "draft" });
          received.resolve();
        }
      }
      if (raw === "finalize") {
        finishes++;
        for (const text of ["Hello", ", world"]) send({ type: "transcript", is_final: true, text });
        send({ type: "flush_done" });
      } else if (event.realtimeInput?.activityEnd) {
        finishes++;
        send({ serverContent: { inputTranscription: { text: "Hello, world" }, turnComplete: true } });
      } else if (event.type === "input_audio_buffer.commit") {
        finishes++;
        send({ type: "input_audio_buffer.committed", item_id: "a" });
        send({ type: "conversation.item.input_audio_transcription.completed", item_id: "a", transcript: "Hello, world" });
      } else if (event.commit) {
        finishes++;
        send({ message_type: "committed_transcript", text: "Hello, world" });
      } else if (event.type === "flush") {
        finishes++;
        send({ type: "data", data: { transcript: "Hello, world" } });
      } else if (event.event === "end") {
        finishes++;
        send({ event: "transcript.final", text: "Hello, world" });
        send({ event: "session.end", audio_duration_s: 0.16 });
      }
    });
  });
  const relayUrl = await listen(t, socket => attachRelay(socket, async (start, input) => {
    assert.equal(start.modelId, entry.id);
    const progress = { source: "measured" as const, audioMs: 0 };
    const text = await streamSpeech({ ...input, progress, provider, model, key: "test" }, (url, options) => {
      connections++;
      assert.ok(options.headers);
      assert.ok(!url.href.includes("test"));
      if (provider === "sarvam") assert.equal(url.searchParams.get("language_code"), "hi-IN");
      if (model === "ink-preview") assert.deepEqual(url.searchParams.getAll("language_hint"), ["hi"]);
      if (model === "ink-2") assert.ok(!url.searchParams.has("language_hint") && !url.searchParams.has("language"));
      if (model === "ink-whisper") assert.equal(url.searchParams.get("language"), "hi");
      return new WebSocket(providerUrl);
    });
    assert.equal(progress.audioMs, 160);
    return { text, invocationId: "inv", aiMetadata: { aiModelId: entry.id, aiProvider: provider, aiKeySource: "platform" } };
  }));
  const client = new WebSocket(relayUrl);
  const final = Promise.withResolvers<string>();
  const draft = Promise.withResolvers<void>();
  client.on("message", data => {
    const event = JSON.parse(data.toString());
    if (event.type === "ready") { client.send(frame); client.send(frame); }
    if (event.type === "draft") { drafts.push(event.text); draft.resolve(); }
    if (event.type === "error") final.reject(new Error("Unexpected relay error"));
    if (event.type === "final") {
      assert.equal(event.invocationId, "inv");
      final.resolve(event.text);
    }
  });
  await once(client, "open");
  client.send(JSON.stringify({ modelId: entry.id, submissionId: "sub", attemptId: crypto.randomUUID(),
    sessionId: crypto.randomUUID(), language: "hi" }));
  await received.promise;
  if (model !== "saaras:v3") { await draft.promise; assert.equal(drafts[0], "draft"); }
  assert.equal(finishes, 0);
  client.send("finish");
  assert.equal(await final.promise, "Hello, world");
  assert.equal(connections, 1);
  assert.equal(finishes, 1);
  assert.deepEqual(Buffer.concat(audio), Buffer.concat([frame, frame]));
});

test("disconnect and cancellation never replay an interrupted stream", async t => {
  for (const abort of [true, false]) {
    const controller = new AbortController();
    const url = await listen(t, ws => ws.once("message", () => abort ? controller.abort() : ws.close()));
    let calls = 0;
    await assert.rejects(streamSpeech({
      provider: "cartesia", model: "ink-2", key: "test", language: "en",
      signal: controller.signal, progress: { source: "measured", audioMs: 0 },
      ready(session) { session.write(Buffer.alloc(1280)); }, draft() {},
    }, () => { calls++; return new WebSocket(url); }), /interrupted/);
    assert.equal(calls, 1);
  }
});

test("browser buffers startup audio and only replays after explicit retry", async t => {
  const starts: string[] = [];
  const frames: number[] = [];
  const url = await listen(t, socket => {
    socket.on("message", (data, binary) => {
      if (binary) {
        frames.push((data as Buffer).length);
        if (starts.length === 1) socket.close();
      } else if (data.toString() === "finish") {
        socket.send(JSON.stringify({ type: "final", text: "Recovered" }));
      } else {
        starts.push(JSON.parse(data.toString()).modelId);
        socket.send(JSON.stringify({ type: "ready" }));
      }
    });
  });
  class Capture {
    port = { close() {}, onmessage: (_: { data: ArrayBuffer }) => {} };
    disconnect() {}
  }
  const globals = {
    location: globalThis.location, AudioWorkletNode: globalThis.AudioWorkletNode,
    WebSocket: globalThis.WebSocket, OfflineAudioContext: globalThis.OfflineAudioContext,
  };
  t.after(() => { Object.assign(globalThis, globals); });
  Object.assign(globalThis, {
    location: new URL(url.replace("ws:", "http:")), AudioWorkletNode: Capture,
    WebSocket, OfflineAudioContext: class {
      async decodeAudioData() { return { length: 1280, sampleRate: 16000, getChannelData: () => new Float32Array(1280) }; }
    },
  });
  const start = { submissionId: "s", sessionId: crypto.randomUUID(), attemptId: crypto.randomUUID(),
    language: "en", modelId: "cartesia-ink-preview" };
  const live = liveRecording(start, () => {});
  await live.attach({
    context: { audioWorklet: { async addModule() {} } },
    connect(node: Capture) { node.port.onmessage({ data: new ArrayBuffer(2560) }); },
  } as unknown as MediaStreamAudioSourceNode);
  await assert.rejects(live.result, /Retry/);
  assert.deepEqual(starts, [start.modelId]);
  const retry = liveRecording(live.start, () => {});
  assert.equal((await retry.replay(new Blob(["audio"]))).text, "Recovered");
  assert.deepEqual(starts, [start.modelId, start.modelId]);
  assert.deepEqual(frames, [2560, 2560]);
});

test("relay rejects missing attempt context and audio sent before authorization", async t => {
  let authorized = 0;
  const url = await listen(t, socket => attachRelay(socket, async () => {
    authorized++;
    throw new Error("Unavailable");
  }));
  for (const first of ["{}", Buffer.alloc(120)]) {
    const ws = new WebSocket(url);
    await once(ws, "open");
    ws.send(first);
    const [code] = await once(ws, "close");
    assert.equal(code, 1011);
  }
  assert.equal(authorized, 0);
});

test("capture resamples 44.1 kHz blocks and flushes the final partial frame", () => {
  for (const rate of [16000, 24000]) {
    const output: (ArrayBuffer | string)[] = [];
    class Processor {
      port = { postMessage: (data: ArrayBuffer | string) => output.push(data) };
    }
    runInNewContext(readFileSync("public/audio/stt-capture.js", "utf8") +
      "\nconst capture = new SttCapture({processorOptions: {rate}});" +
      "\nfor(let i=0;i<100;i++)capture.process([[new Float32Array(128).fill(0.5)]]);" +
      "\ncapture.port.onmessage();", {
      AudioWorkletProcessor: Processor, sampleRate: 44100, rate,
      registerProcessor() {},
    });
    assert.equal(output.pop(), "end");
    assert.equal((output as ArrayBuffer[]).reduce((n, frame) => n + frame.byteLength, 0),
      Math.floor(12800 * rate / 44100) * 2);
  }
});
