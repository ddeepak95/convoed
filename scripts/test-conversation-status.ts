import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ConversationStatus, waitHint } from "../src/components/Shared/KonvoVoice/ConversationStatus";
import { warmConversationRoutes } from "../src/lib/multimodal/warmRoutes";
import { speechIntervals } from "../src/lib/multimodal/speechTiming";

test("greeting announces real progress with guidance at five and fifteen seconds", () => {
  const html = renderToStaticMarkup(createElement(ConversationStatus, { phase: "greeting" }));
  assert.match(html, /role="status"/);
  assert.match(html, /first response/);
  assert.equal(waitHint("starting", 4999), "");
  assert.match(waitHint("greeting", 5000), /first response/);
  assert.match(waitHint("greeting", 14999), /first response/);
  assert.match(waitHint("greeting", 15000), /longer than usual/);
  assert.equal(waitHint("listening", 30000), "");
  assert.doesNotMatch(waitHint("replying", 5000), /first response/);
  const timings = speechIntervals({ firstTextReceived: 460, firstTextFrame: 478 });
  assert.equal(timings["Start to first text frame"], 478);
});

test("development warms each handler once without starting an attempt or posting data", async t => {
  const previous = process.env.NODE_ENV;
  const setEnv = (value: string) => Reflect.set(process.env, "NODE_ENV", value);
  t.after(() => {
    if (previous === undefined) Reflect.deleteProperty(process.env, "NODE_ENV");
    else setEnv(previous);
  });
  const requests: string[] = [];
  t.mock.method(console, "debug", () => {});
  t.mock.method(globalThis, "fetch", async (url: string, options: RequestInit) => {
    requests.push([url, options.method, options.body ?? ""].join(" "));
    return new Response(null, { status: 204 });
  });
  setEnv("production");
  warmConversationRoutes(true);
  assert.equal(requests.length, 0);
  setEnv("development");
  warmConversationRoutes(false);
  warmConversationRoutes(false);
  assert.deepEqual(requests, ["/api/multimodal/turn HEAD "]);
  warmConversationRoutes(true);
  warmConversationRoutes(true);
  await Promise.resolve();
  assert.deepEqual(requests, ["/api/multimodal/turn HEAD ", "/api/multimodal/transcribe HEAD "]);
});
