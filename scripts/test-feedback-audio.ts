import { feedbackPlayback } from "../src/lib/multimodal/feedbackPlayback";
import assert from "node:assert/strict";
import test from "node:test";
import { readFinishResponse } from "../src/lib/multimodal/readFinishResponse";
import { feedbackLocale, feedbackNarrative, feedbackVoice, splitFeedback } from "../src/lib/feedbackSpeech";
import { validateFeedbackDoc } from "../src/types/feedbackDoc";
import { requestSpeechAudio } from "../src/lib/konvo-voice/speech/requestSpeechAudio";

const models = { ttsConfigured: true, ttsModelId: "openai-gpt-4o-mini-tts" };

test("structured narration uses only headings and content, with legacy fallback", () => {
  const doc = validateFeedbackDoc({
    version: 1, locale: "fr",
    blocks: [
      { kind: "section", title: "Progress", content: "Good introduction." },
      { kind: "section", title: "Practice", content: "Use examples." },
    ],
  });
  assert.equal(doc?.locale, "fr");
  assert.equal(feedbackNarrative(doc, "Summary"), "Progress\nGood introduction.\n\nPractice\nUse examples.");
  assert.equal(feedbackNarrative(null, " Older feedback "), "Older feedback");
  assert.equal(feedbackNarrative(undefined, " "), "");
});

test("only use configured voices for the feedback language", () => {
  assert.equal(feedbackLocale("speaking_practice", "es", "fr"), "fr");
  assert.equal(feedbackLocale("speaking_practice", "es", ""), "es");
  assert.equal(feedbackLocale("learning", "es", "fr"), "es");
  assert.equal(feedbackVoice("a", undefined, "fr"), undefined);
  assert.equal(feedbackVoice("a", { ...models, ttsConfigured: false }, "fr"), undefined);
  assert.equal(feedbackVoice("a", models, "unavailable"), undefined);
  assert.deepEqual(feedbackVoice("a", models, "fr"), {
    assignmentId: "a", language: "fr", ttsModelId: models.ttsModelId,
  });
});

test("long narration splits at sections, sentences and safe character boundaries", () => {
  assert.deepEqual(splitFeedback("First.\n\nSecond. Third.", 10), ["First.", "Second.", "Third."]);
  assert.deepEqual(splitFeedback("您好。再见。", 4), ["您好。", "再见。"]);
  assert.deepEqual(splitFeedback("abc😀xyz", 4), ["abc", "😀xy", "z"]);
});

test("receive written feedback before the native track, even with split UTF-8 frames", async () => {
  const stream = new TransformStream<Uint8Array, Uint8Array>();
  const writer = stream.writable.getWriter();
  const parsed = readFinishResponse(new Response(stream.readable, {
    headers: { "content-type": "application/x-feedback-audio" },
  }));
  const header = new TextEncoder().encode(JSON.stringify({ attempt: { feedback: "Bien!" } }) + "\n");
  await writer.write(header.slice(0, 5));
  await writer.write(new Uint8Array([...header.slice(5), 82, 73]));
  const result = await parsed;
  assert.equal(result.attempt.feedback, "Bien!");
  await writer.write(new Uint8Array(60));
  await writer.close();
  const clip = await result.nativeAudio;
  assert.equal(clip?.type, "audio/wav");
  assert.equal(clip?.size, 62);
});

test("a missing or interrupted native track keeps the assessment usable", async () => {
  const result = await readFinishResponse(new Response('{"attempt":{"id":"a"}}\n', {
    headers: { "content-type": "application/x-feedback-audio" },
  }));
  assert.equal(result.attempt.id, "a");
  assert.equal(await result.nativeAudio, null);
});

test("feedback requests use metered TTS and turn raw PCM into playable WAV", async (t) => {
  const voice = feedbackVoice("a", models, "en")!;
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    assert.equal(url, "/api/multimodal/tts");
    assert.deepEqual(JSON.parse(String(init.body)), { ...voice, text: "Hello", purpose: "feedback" });
    return new Response([
      { type: "speech_start", mimeType: "audio/pcm", sampleRate: 24000 },
      { type: "speech_chunk", base64: "AAAAAA==" },
      { type: "speech_end" },
    ].map(event => "data: " + JSON.stringify(event) + "\n\n").join(""));
  });
  const samples: number[] = [];
  const blob = await requestSpeechAudio(voice, "Hello", undefined, "feedback", (bytes, rate) => {
    assert.equal(rate, 24000);
    samples.push(...bytes);
  });
  assert.deepEqual(samples, [0,0,0,0]);
  assert.equal(blob.type, "audio/wav");
  assert.equal(await blob.slice(0, 4).text(), "RIFF");
});

test("native PCM plays before completion and the finished WAV includes every split sample", async () => {
  const stream = new TransformStream<Uint8Array, Uint8Array>();
  const writer = stream.writable.getWriter();
  const response = readFinishResponse(new Response(stream.readable, {
    headers: {"content-type": "application/x-feedback-audio; format=pcm16"},
  }));
  const header = new TextEncoder().encode('{"attempt":{"id":"a"}}\n');
  await writer.write(Uint8Array.from([...header, 1, 2, 3]));
  const result = await response;
  const heard: number[] = [];
  result.nativePcm!.subscribe((bytes, rate) => {
    assert.equal(rate, 24000);
    heard.push(...bytes);
  });
  assert.deepEqual(heard, [1,2]);
  await writer.write(Uint8Array.of(4,5,6,1));
  await writer.close();
  const clip = await result.nativeAudio;
  assert.deepEqual(heard, [1,2,3,4,5,6]);
  assert.deepEqual(Array.from(new Uint8Array(await clip!.arrayBuffer()).slice(44)), heard);
});

test("interrupted native narration retains the written grade without a partial replay", async () => {
  const response = new Response(new Blob(['{"attempt":{"id":"a"}}\n', Uint8Array.of(1,2,0)]), {
    headers: {"content-type":"application/x-feedback-audio; format=pcm16"},
  });
  const result = await readFinishResponse(response);
  assert.equal(result.attempt.id, "a");
  assert.equal(await result.nativeAudio, null);
});

test("playback starts before the last sample, queues in order and can pause", async t => {
  const previous = globalThis.AudioContext;
  t.after(() => { globalThis.AudioContext = previous; });
  const starts: number[] = [];
  const samples: Float32Array[] = [];
  let ended: () => void = () => assert.fail("missing source");
  class Context {
    currentTime = 0;
    state = "running";
    onstatechange?: () => void;
    async resume() { this.state = "running"; this.onstatechange?.(); }
    async suspend() { this.state = "suspended"; this.onstatechange?.(); }
    async close() { this.state = "closed"; }
    createBuffer(_: number, length: number, rate: number) {
      const channel = new Float32Array(length);
      samples.push(channel);
      return {duration:length / rate, getChannelData: () => channel};
    }
    createBufferSource() {
      return {
        connect() {},
        onended() {},
        start(time: number) { starts.push(time); ended = this.onended; },
      };
    }
  }
  Object.assign(globalThis,{AudioContext: Context});
  const states: string[] = [];
  const stream = feedbackPlayback(state => states.push(state));
  stream.append(Uint8Array.of(0,128,0),24000);
  assert.equal(starts.length,1);
  stream.toggle();
  assert.equal(states.at(-1),"paused");
  stream.toggle();
  assert.equal(states.at(-1),"playing");
  stream.append(Uint8Array.of(64),24000);
  assert.deepEqual(samples.map(channel => channel[0]),[-1,0.5]);
  assert.equal(starts[1], starts[0] + 1/24000);
  const finish = stream.finish();
  ended();
  assert.equal(await finish,true);
});
