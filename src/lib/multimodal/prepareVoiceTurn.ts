import { captureVoice, voiceSocketUrl } from "./voiceSocket";

export function prepareVoiceTurn(
  body: { assistantMessageId: string },
  studentId: string | null,
  direct: boolean,
  draft?: (text: string) => void,
) {
  const greeting = studentId === null;
  const response = Promise.withResolvers<Response>();
  const flushed = Promise.withResolvers<void>();
  const queue: (ArrayBuffer | string)[] = [];
  let socket: WebSocket | undefined;
  let capture: AudioWorkletNode | undefined;
  let stream: ReadableStreamDefaultController<Uint8Array> | undefined;
  let rejectedByServer = false;
  let closed = false;
  let submitted = false;
  const timer = setTimeout(cancel, 15000);
  void response.promise.catch(() => {});

  function disconnect() {
    closed = true;
    clearTimeout(timer);
    queue.length = 0;
    capture?.disconnect();
    capture?.port.close();
    socket?.close();
    flushed.resolve();
  }
  function cancel() {
    if (closed) return;
    disconnect();
    const error = new TypeError("Voice connection lost.");
    stream?.error(error);
    response.reject(error);
  }
  function send(frame: ArrayBuffer | string) {
    if (closed) return;
    if (socket?.readyState === WebSocket.OPEN) {
      if (socket.bufferedAmount > 2097152) return cancel();
      socket.send(frame);
    } else if (queue.length < 375) queue.push(frame);
    else cancel();
  }
  async function connect() {
    const url = await voiceSocketUrl("/api/multimodal/turn");
    if (closed) return;
    const ws = (socket = new WebSocket(url));
    ws.binaryType = "arraybuffer";
    ws.onopen = () => {
      if (closed) return;
      clearTimeout(timer);
      ws.send(JSON.stringify({ type: greeting ? "greeting" : "start", body, direct }));
      for (const frame of queue.splice(0)) send(frame);
    };
    ws.onerror = cancel;
    ws.onclose = (event) => {
      if (closed) return;
      if (event.code !== 1000 || !stream) return cancel();
      stream.close();
      disconnect();
    };
    ws.onmessage = ({ data }) => {
      if (closed) return;
      try {
        if (data instanceof ArrayBuffer) return stream!.enqueue(new Uint8Array(data));
        const msg = JSON.parse(data);
        if (typeof msg.draft === "string") {
          if (!submitted) draft?.(msg.draft);
          return;
        }
        rejectedByServer = msg.status >= 400;
        response.resolve(
          new Response(
            new ReadableStream({
              start(controller) {
                stream = controller;
              },
              cancel,
            }),
            { status: msg.status },
          ),
        );
      } catch {
        cancel();
      }
    };
  }
  void connect().catch(cancel);
  return {
    cancel,
    get closed() { return closed; },
    studentId,
    assistantMessageId: body.assistantMessageId,
    async attach(source: MediaStreamAudioSourceNode) {
      try {
        capture = await captureVoice(
          source,
          16000,
          () => closed,
          cancel,
          () => flushed.resolve(),
          send,
        );
      } catch {
        cancel();
      }
    },
    sending() {
      send(JSON.stringify({ type: "sending" }));
      if (direct && !closed) {
        capture?.port.postMessage("stop");
        const timeout = setTimeout(cancel, 3000);
        void flushed.promise.then(() => clearTimeout(timeout));
      }
    },
    async submit(text: string, meta: unknown, signal: AbortSignal, fallback: () => Promise<Response>) {
      signal.throwIfAborted();
      signal.addEventListener("abort", cancel, { once: true });
      if (direct) await flushed.promise;
      signal.throwIfAborted();
      if (rejectedByServer) return response.promise;
      if (closed && !direct) return fallback();
      if (closed) throw new TypeError("Voice connection lost.");
      submitted = true;
      send(JSON.stringify({ type: "submit", text, ...(meta ?? {}) }));
      return response.promise;
    },
  };
}
