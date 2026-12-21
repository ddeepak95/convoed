import test, { type TestContext } from "node:test";
import assert from "node:assert/strict";
import { directConversation } from "../src/lib/multimodal/directConversation";
import { realtimeRecovery } from "../src/lib/multimodal/realtimeRecovery";

function setup(t: TestContext) {
  const prev = {
    WebSocket: globalThis.WebSocket,
    document: globalThis.document,
    window: globalThis.window,
  };
  const page = Object.assign(new EventTarget(), { visibilityState: "visible" });
  const params = {
    attemptId: crypto.randomUUID(),
    submissionId: "activity",
    sessionId: crypto.randomUUID(),
    language: "en",
  };
  const calls: string[] = [];
  const usage: number[] = [];
  const heartbeat = Promise.withResolvers<Response>();
  const state = { owner: "", offline: false, expired: false, lostOpen: false, holdHeartbeat: false };
  const connections: Socket[] = [];
  class Socket {
    static OPEN = 1;
    static CLOSING = 2;
    readyState = 1;
    onopen?: () => void;
    onclose?: () => void;
    onmessage?: (event: { data: string }) => void;
    constructor() {
      connections.push(this);
      queueMicrotask(() => this.onopen?.());
    }
    send(raw: string) {
      if (JSON.parse(raw).setup) this.onmessage?.({ data: JSON.stringify({ setupComplete: {} }) });
    }
    close() {
      this.readyState = 3;
      this.onclose?.();
    }
  }
  Object.assign(globalThis, { WebSocket: Socket, document: page, window: new EventTarget() });
  t.after(() => {
    Object.assign(globalThis, prev);
  });
  t.mock.method(globalThis, "fetch", async (_url: string, init: RequestInit) => {
    const { command, lease } = JSON.parse(String(init.body));
    calls.push(command.type);
    if (command.type === "heartbeat" && state.holdHeartbeat) return heartbeat.promise;
    if (command.type === "usage") usage.push(command.input);
    if (state.offline) throw new Error("offline");
    if (command.type === "open") {
      if (state.owner) return Response.json({ error: "other tab" }, { status: 409 });
      state.owner = command.claim;
      if (state.lostOpen) throw new Error("lost credential");
      return Response.json({ token: "temporary", model: "test", lease: state.owner, history: [] });
    }
    if (command.type === "usage" && state.owner === lease) state.owner = "";
    if (command.type === "heartbeat" && state.expired)
      return Response.json({ error: "expired" }, { status: 409 });
    return Response.json({ ok: true });
  });
  const studentMessages: string[] = [];
  function start() {
    const first = Promise.withResolvers<void>();
    const second = Promise.withResolvers<void>();
    const session = directConversation(params, AbortSignal.timeout(3000), (event) => {
      if (event.type === "message" && event.role === "student") studentMessages.push(event.content);
      if (event.type === "ready") (connections.length === 1 ? first : second).resolve();
    });
    const done = session.run();
    return { done, stop: session.controls.end, first: first.promise, second: second.promise };
  }
  return { start, calls, connections, state, page, params, usage, heartbeat, studentMessages };
}

test("a failed cleanup is settled on the next click without waiting for lease expiry", async (t) => {
  const { start, state, calls, connections, usage } = setup(t);
  const live = start();
  await live.first;
  connections[0].onmessage?.({ data: JSON.stringify({ usageMetadata: { promptTokenCount: 42 } }) });
  state.offline = true;
  live.stop();
  await assert.rejects(live.done, /offline/);
  assert.ok(state.owner);
  state.offline = false;
  const next = start();
  await next.second;
  assert.deepEqual(calls, ["open", "usage", "usage", "open"]);
  assert.deepEqual(usage, [42, 42]);
  next.stop();
  await next.done;
  assert.equal(state.owner, "");
});

test("sleep during token delivery leaves a recoverable claim", async (t) => {
  const { start, state } = setup(t);
  state.lostOpen = true;
  await assert.rejects(start().done, /lost credential/);
  assert.equal(state.owner, "");
});

test("a stale cleanup cannot settle another tab's connection", async (t) => {
  const { start, state, params } = setup(t);
  const owner = (state.owner = crypto.randomUUID());
  realtimeRecovery(params.attemptId).remember({
    sessionId: params.sessionId,
    lease: crypto.randomUUID(),
    totals: { input: 0, output: 0, thinking: 0, audioIn: 0, audioOut: 0 },
  });
  await assert.rejects(start().done, /other tab/);
  assert.equal(state.owner, owner);
});

test("wake reconnects an expired lease from saved history without a resume handle", async (t) => {
  const { start, page, state, calls } = setup(t);
  const live = start();
  await live.first;
  state.expired = true;
  page.dispatchEvent(new Event("visibilitychange"));
  await live.second;
  assert.deepEqual(calls, ["open", "heartbeat", "usage", "open"]);
  live.stop();
  await live.done;
});

test("a disconnected hidden tab waits for visibility before reopening", async (t) => {
  const { start, page, connections, calls } = setup(t);
  const live = start();
  await live.first;
  page.visibilityState = "hidden";
  connections[0].close();
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(calls, ["open", "usage"]);
  page.visibilityState = "visible";
  page.dispatchEvent(new Event("visibilitychange"));
  await live.second;
  live.stop();
  await live.done;
});

test("an old heartbeat failure cannot close the replacement socket", async (t) => {
  const { start, page, connections, state, heartbeat } = setup(t);
  const live = start();
  await live.first;
  state.holdHeartbeat = true;
  page.dispatchEvent(new Event("visibilitychange"));
  connections[0].close();
  await live.second;
  heartbeat.resolve(Response.json({ error: "expired" }, { status: 409 }));
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(connections.length, 2);
  assert.equal(connections[1].readyState, 1);
  live.stop();
  await live.done;
});

test("hands-free chat shows only the final learner transcript", async t => {
  const { start, connections, studentMessages } = setup(t);
  const live = start();
  await live.first;
  const send = (serverContent: object) => connections[0].onmessage?.({data: JSON.stringify({serverContent})});
  send({interimInputTranscription: {text: "Hel"}});
  send({inputTranscription: {text: "Hello"}});
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(studentMessages, []);
  send({inputTranscription: {text: " there", finished: true}});
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(studentMessages, ["Hello there"]);
  live.stop();
  await live.done;
});
