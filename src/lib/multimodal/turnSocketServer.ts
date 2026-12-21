import { WebSocket, type RawData } from "ws";

export type PreparedInput = {
  greeting: boolean;
  signal: AbortSignal;
  sending: Promise<void>;
  submitted: Promise<{ text: string; invocationId?: string; aiMetadata?: Record<string, string> }>;
  audio?: (push: (frame: Buffer) => void, end: () => void) => void;
  preview: (text: string) => boolean;
};

// One recording per connection. Only the final transcript and its attribution
// can change once the attempt and model have been resolved.
export function attachTurn(
  socket: WebSocket,
  serve: (body: unknown, input: PreparedInput) => Promise<Response>,
) {
  const controller = new AbortController();
  const { signal } = controller;
  const sending = Promise.withResolvers<void>();
  const submitted = Promise.withResolvers<Awaited<PreparedInput["submitted"]>>();
  const queue: Buffer[] = [];
  let bytes = 0;
  let greeting = false;
  let direct = false;
  let push: ((frame: Buffer) => void) | undefined;
  let end: (() => void) | undefined;
  let state: "initial" | "recording" | "sending" | "submitted" = "initial";
  const timer = setTimeout(stop, 240000);
  function stop() {
    clearTimeout(timer);
    controller.abort();
    sending.resolve();
    submitted.resolve({ text: "" });
    if (socket.readyState === WebSocket.OPEN) socket.close(1011);
  }
  socket.once("error", stop);
  socket.once("close", stop);

  async function respond(body: unknown) {
    const response = await serve(body, {
      greeting, signal,
      sending: sending.promise,
      submitted: submitted.promise,
      audio: direct
        ? (write, finish) => {
            signal.throwIfAborted();
            push = write;
            end = finish;
            for (const chunk of queue.splice(0)) push(chunk);
            if (state === "submitted") end();
          }
        : undefined,
      preview(text) {
        if (signal.aborted || state === "submitted") return false;
        socket.send(JSON.stringify({ draft: text }));
        return true;
      },
    });
    signal.throwIfAborted();
    socket.send(JSON.stringify({ status: response.status }));
    const reader = response.body?.getReader();
    while (reader) {
      const { value, done } = await reader.read();
      if (done) break;
      signal.throwIfAborted();
      if (socket.bufferedAmount > 4194304) throw new Error("Slow turn connection");
      socket.send(value);
    }
    socket.close(1000);
  }
  socket.on("message", (raw: RawData, binary) => {
    try {
      if (signal.aborted || state === "submitted") return stop();
      if (binary) {
        if (
          !direct ||
          !Buffer.isBuffer(raw) ||
          !raw.length ||
          raw.length > 8192 ||
          queue.length >= 1500 ||
          raw.length % 2 ||
          (bytes += raw.length) > 3 * 1024 * 1024
        )
          return stop();
        if (push) push(raw);
        else queue.push(raw);
        return;
      }
      const msg = JSON.parse(raw.toString());
      if (state === "initial" && (msg.type === "start" || msg.type === "greeting")) {
        greeting = msg.type === "greeting";
        if (greeting && msg.direct) return stop();
        state = "recording";
        direct = msg.direct === true;
        void respond(msg.body).catch(stop);
      } else if (state === "recording" && msg.type === "sending") {
        state = "sending";
        sending.resolve();
      } else if (
        state === "sending" &&
        msg.type === "submit" &&
        (greeting ? msg.text === "" : direct ? bytes > 0 : typeof msg.text === "string" && msg.text.trim())
      ) {
        state = "submitted";
        submitted.resolve(msg);
        end?.();
      } else stop();
    } catch {
      stop();
    }
  });
}
