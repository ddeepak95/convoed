import { prepareVoiceTurn } from "../src/lib/multimodal/prepareVoiceTurn";
import { attachTurn } from "../src/lib/multimodal/turnSocketServer";
import { playbackPercentiles, speechIntervals } from "../src/lib/multimodal/speechTiming";
import assert from "node:assert/strict";
import { once } from "node:events";
import type { AddressInfo } from "node:net";
import test from "node:test";
import WebSocket, { WebSocketServer } from "ws";
import { runGeminiLiveTurn } from "../src/lib/ai/gateway/geminiLiveTransport";
import { buildMultimodalDirectives } from "../src/lib/ai/multimodal-directives";
import { computeUsage } from "../src/lib/ai/metering/computeUsage";

import { createDefaultLocalAiSettings } from "../src/lib/ai/catalog/defaults";
import { resolveClassEffectiveFunctionBinding } from "../src/lib/ai/catalog/helpers";
import {
  conversationMode,
  GEMINI_LIVE_MODEL,
  usesTextTutor,
} from "../src/lib/multimodal/conversationMode";

test("text-only and tap-to-hear use the text tutor only for typed activities", () => {
  for (const speechMode of ["none", "on_demand"] as const) {
    const output = { speechMode };
    assert.equal(usesTextTutor({ input: { modes: ["text"] }, output }), true);
    assert.equal(usesTextTutor({ input: { modes: ["text", "audio"] }, output }), false);
    assert.equal(usesTextTutor({ input: { modes: ["text"] }, output, realtimeConversation: true }), false);
  }
  assert.equal(usesTextTutor({ input: { modes: ["text"] }, output: { speechMode: "automatic" } }), false);
  assert.equal(usesTextTutor(undefined), false);
});

test("conversation mode inherits across scopes and supports an explicit Standard override", () => {
  const platform = createDefaultLocalAiSettings("platform");
  const institution = createDefaultLocalAiSettings("institution");
  const classroom = createDefaultLocalAiSettings("class");
  const effective = () =>
    conversationMode(
      resolveClassEffectiveFunctionBinding(
        classroom,
        institution,
        platform,
        "realtime_dialogue",
      ),
    );
  assert.equal(effective(), "standard");
  platform.functions.realtime_dialogue = {
    providerId: "google",
    modelId: GEMINI_LIVE_MODEL,
  };
  assert.equal(effective(), GEMINI_LIVE_MODEL);
  institution.functions.realtime_dialogue = {
    providerId: "google",
    modelId: "standard",
  };
  assert.equal(effective(), "standard");
  classroom.functions.realtime_dialogue = platform.functions.realtime_dialogue;
  assert.equal(effective(), GEMINI_LIVE_MODEL);
});

test("keeping a Live model configured does not switch the class default", () => {
  const platform = createDefaultLocalAiSettings("platform");
  platform.functions.realtime_dialogue = { providerId: "google", modelId: GEMINI_LIVE_MODEL, standardByDefault: true };
  const effective = resolveClassEffectiveFunctionBinding(createDefaultLocalAiSettings("class"),
    createDefaultLocalAiSettings("institution"), platform, "realtime_dialogue");
  assert.equal(effective?.modelId, GEMINI_LIVE_MODEL);
  assert.equal(conversationMode(effective), "standard");
});

test("native tutor instructions request speech instead of a structured response", () => {
  const directives = buildMultimodalDirectives({
    nativeAudio: true,
    availableActions: ["mcq"],
    primaryLanguageLabel: "French",
    endInstruction: "Finish after the second question.",
  });
  assert.match(directives, /French/);
  assert.match(directives, /mcq tool/);
  assert.match(directives, /second question/);
  assert.doesNotMatch(directives, /Respond with a JSON object/);
});

test("Live prices text, speech and thinking once and records session time", () => {
  const usage = computeUsage({
    catalogModelId: "gemini-4-live",
    usageType: "realtime_dialogue",
    metrics: {
      inputTokens: 100,
      outputTokens: 100,
      sessionSeconds: 3,
      tokenDetails: {
        audioInputTokens: 40,
        audioOutputTokens: 70,
        reasoningTokens: 10,
      },
    },
  });
  assert.equal(usage.missingRate, false);
  assert.ok(
    Math.abs(usage.costUsd! - (60 * 0.75 + 40 * 3 + 30 * 4.5 + 70 * 12) / 1e6) <
      1e-12,
  );
});

for (const scenario of ["normal", "silence", "disconnect", "stream", "cancel"] as const) {
  test("record-and-send " + scenario, async (t) => {
    const server = new WebSocketServer({ host: "127.0.0.1", port: 0 });
    await once(server, "listening");
    t.after(
      () => new Promise<void>((resolve) => server.close(() => resolve())),
    );
    const { port } = server.address() as AddressInfo;
    const received: string[] = [];
    const streamed = scenario === "stream" || scenario === "cancel";
    const controller = new AbortController();
    let submit: () => void;
    server.on("connection", (socket) => {
      const send = (event: object) => socket.send(JSON.stringify(event));
      socket.on("message", (raw) => {
        const frame = JSON.parse(raw.toString());
        if (frame.setup) {
          assert.deepEqual(frame.setup.contextWindowCompression, { slidingWindow: {} });
          assert.equal(
            frame.setup.historyConfig.initialHistoryInClientContent,
            true,
          );
          send({ setupComplete: {} });
        }
        if (frame.clientContent) received.push("history");
        if (frame.realtimeInput?.activityStart) received.push("start");
        if (frame.realtimeInput?.audio) {
          received.push("audio");
          if (streamed) send({serverContent: {inputTranscription: {text:"Hello", finished: true}}});
        }
        if (!frame.realtimeInput?.activityEnd) return;
        received.push("end");
        if (scenario === "disconnect") return socket.close();
        if (scenario === "normal") {
          send({ serverContent: { interimInputTranscription: { text: "Hel" } } });
          send({
            serverContent: {
              inputTranscription: { text: "Hello", finished: true },
            },
          });
        }
        send({
          serverContent: {
            outputTranscription: { text: "Hi" },
            modelTurn: { parts: [{ inlineData: { data: "AAA=" } }] },
            turnComplete: true,
          },
        });
      });
    });
    const emitted: string[] = [];
    const result = runGeminiLiveTurn(
      {
        apiKey: "",
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(3000)]),
        liveInput: streamed ? (push, end) => {
          submit = end;
          push(Buffer.alloc(12));
        } : undefined,
        silent: false,
        actions: [],
        call: {
          system: "Tutor",
          messages: [
            { role: "assistant", content: "Begin" },
            {
              role: "user",
              content: [
                {
                  type: "file",
                  data: "AAA=",
                  mediaType: "audio/pcm;rate=16000",
                },
              ],
            },
          ],
        },
        onTranscriptPreview(text) {
          emitted.push("preview:" + text);
          if (streamed) {
            assert.deepEqual(received, ["history", "start", "audio"]);
            if (scenario === "cancel") controller.abort();
            else submit();
          }
        },
        async onTranscript(text) {
          emitted.push(text);
        },
        onAudio() {
          emitted.push("audio");
        },
        onText(text) {
          emitted.push(text);
        },
      },
      () => new WebSocket("ws://127.0.0.1:" + port),
    );
    if (scenario === "cancel") {
      await assert.rejects(result, /interrupted/);
      assert.deepEqual(emitted, ["preview:Hello"]);
      return;
    }
    if (scenario === "disconnect")
      await assert.rejects(result, /before the turn completed/);
    else await result;
    assert.deepEqual(received, ["history", "start", "audio", "end"]);
    assert.deepEqual(
      emitted,
      scenario === "stream" ? ["preview:Hello", "Hello", "Hi", "audio"] :
      scenario === "normal" ? ["preview:Hel", "preview:Hello", "Hello", "Hi", "audio"] : [],
    );
  });
}

test("prepared turn waits for Send and the final transcript, streams the reply once", async t => {
  const server = new WebSocketServer({host: "127.0.0.1", port: 0});
  await once(server, "listening");
  t.after(() => server.close());
  const steps: string[] = [];
  server.on("connection", ws => attachTurn(ws, async (_, input) => {
    steps.push("prepare");
    await input.sending;
    steps.push("connect");
    const final = await input.submitted;
    steps.push(final.text);
    return new Response("reply");
  }));
  const client = new WebSocket("ws://127.0.0.1:" + (server.address() as AddressInfo).port);
  await once(client,"open");
  const result: string[] = [];
  client.on("message", data => result.push(data.toString()));
  for (const type of ["start","sending","submit"]) client.send(JSON.stringify({type, text: "final"}));
  await once(client,"close");
  assert.deepEqual(steps, ["prepare", "connect", "final"]);
  assert.deepEqual(result, [JSON.stringify({status: 200}), "reply"]);
});

test("playback percentiles use the latest 100 measurements for each model combination", () => {
  for (let i = 0; i < 100; i++) playbackPercentiles("first", i);
  assert.deepEqual(playbackPercentiles("first", 100), {models:"first", count:100, p50:50, p95:95});
  assert.equal(playbackPercentiles("second", 3).p95, 3);
});

test("a short recording flushes queued PCM before ending activity when setup is slow", async t => {
  const server = new WebSocketServer({host: "127.0.0.1", port: 0});
  await once(server, "listening");
  t.after(() => server.close());
  const events: (number | string)[] = [];
  server.on("connection", ws => attachTurn(ws, async (_, input) => {
    await input.submitted;
    input.audio!(pcm => events.push(pcm.readInt16LE()), () => events.push("end"));
    return new Response("ok");
  }));
  const client = new WebSocket("ws://127.0.0.1:" + (server.address() as AddressInfo).port);
  await once(client, "open");
  client.send(JSON.stringify({type:"start", direct:true}));
  client.send(Buffer.from([1,0]));
  client.send(JSON.stringify({type:"sending"}));
  client.send(Buffer.from([2,0]));
  client.send(JSON.stringify({type:"submit"}));
  await once(client, "close");
  assert.deepEqual(events, [1, 2, "end"]);
});

test("browser submits while connecting and consumes SSE bytes without repeating the turn", async t => {
  const server = new WebSocketServer({host:"127.0.0.1", port:0});
  await once(server,"listening");
  const globals = {location: globalThis.location, WebSocket: globalThis.WebSocket};
  t.after(() => { Object.assign(globalThis,globals); server.close(); });
  Object.assign(globalThis,{location:new URL("http://127.0.0.1:"+(server.address() as AddressInfo).port),WebSocket});
  let calls = 0;
  server.on("connection", ws => attachTurn(ws, async (_, input) => {
    calls++;
    const final = await input.submitted;
    return new Response("data: "+final.text+"\n\n");
  }));
  const prepared = prepareVoiceTurn({assistantMessageId:"reply"}, "student", false, () => {});
  prepared.sending();
  const response = await prepared.submit("hello", {}, AbortSignal.timeout(3000), () => assert.fail("unexpected fallback"));
  assert.equal(await response.text(), "data: hello\n\n");
  assert.equal(calls,1);
});

test("greeting prepares before Start, connects during reset, and waits to generate", async t => {
  const server = new WebSocketServer({ host: "127.0.0.1", port: 0 });
  await once(server, "listening");
  const globals = {location: globalThis.location, WebSocket: globalThis.WebSocket};
  t.after(() => { Object.assign(globalThis, globals); server.close(); });
  Object.assign(globalThis, {location: new URL("http://127.0.0.1:" + (server.address() as AddressInfo).port), WebSocket});
  const ready = Promise.withResolvers<void>();
  const connected = Promise.withResolvers<void>();
  const steps: string[] = [];
  server.on("connection", ws => attachTurn(ws, async (_, input) => {
    assert.equal(input.greeting, true);
    assert.equal(input.audio, undefined);
    steps.push("prepared");
    ready.resolve();
    await input.sending;
    steps.push("connect");
    connected.resolve();
    const final = await input.submitted;
    assert.equal(final.text, "");
    steps.push("generate");
    return new Response("hello");
  }));
  const prepared = prepareVoiceTurn({assistantMessageId:"first"}, null, false, () => {});
  t.after(prepared.cancel);
  await ready.promise;
  assert.deepEqual(steps, ["prepared"]);
  prepared.sending();
  await connected.promise;
  assert.deepEqual(steps, ["prepared", "connect"]);
  steps.push("reset complete");
  const reply = await prepared.submit("", undefined, AbortSignal.timeout(3000), () => assert.fail("unexpected POST"));
  assert.equal(await reply.text(), "hello");
  assert.deepEqual(steps, ["prepared","connect","reset complete","generate"]);
});

test("discarding an idle greeting cannot trigger inference", async t => {
  const server = new WebSocketServer({ host:"127.0.0.1", port:0 });
  await once(server,"listening");
  t.after(() => server.close());
  const stopped = Promise.withResolvers<boolean>();
  server.on("connection", ws => attachTurn(ws, async (_, input) => {
    ws.send("prepared");
    await input.sending;
    stopped.resolve(input.signal.aborted);
    return new Response(null);
  }));
  const client = new WebSocket("ws://127.0.0.1:" + (server.address() as AddressInfo).port);
  await once(client, "open");
  client.send(JSON.stringify({type:"greeting"}));
  await once(client,"message");
  client.close();
  assert.equal(await stopped.promise, true);
});

test("greeting diagnostics include the reset and exclude idle preparation from server setup", () => {
  const phases = speechIntervals({attemptReady: 3, resetStart: 4, resetEnd: 104, playbackScheduled: 405},
    {submitted: 12500, llmStart: 12510});
  assert.equal(phases["Conversation reset"], 100);
  assert.equal(phases["Server setup after submission"], 10);
  assert.equal(phases["Total to scheduled playback"], 405);
});
