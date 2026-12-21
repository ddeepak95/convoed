import { audioBufferSliceToWavBlob } from "./audioBufferToWav";
import { liveSampleRate, type LiveTranscript } from "./liveTypes";
import type { StreamStart } from "./liveRelay";

const path = "/api/multimodal/transcribe/stream";

export function liveRecording(start: StreamStart, draft: (text: string) => void) {
  const rate = liveSampleRate(start.modelId);
  const queue: ArrayBuffer[] = [];
  let socket: WebSocket | undefined;
  let capture: AudioWorkletNode | undefined;
  let ready = false;
  let finishing = false;
  let closed = false;
  let timer: ReturnType<typeof setTimeout>;
  let resolve!: (value: LiveTranscript) => void;
  let reject!: (reason: Error) => void;
  const result = new Promise<LiveTranscript>((yes, no) => { resolve = yes; reject = no; });
  // The connection can fail before the learner presses Send.
  void result.catch(() => {});
  function close() {
    closed = true;
    clearTimeout(timer);
    capture?.disconnect();
    capture?.port.close();
    socket?.close();
    queue.length = 0;
  }
  function cancel() {
    if (closed) return;
    close();
    reject(new Error("Live transcription stopped. Retry this recording or record again."));
  }
  function push(frame: ArrayBuffer) {
    if (closed) return;
    if (!ready) {
      if (queue.length >= 375) return cancel();
      queue.push(frame);
    } else if (socket?.readyState === WebSocket.OPEN && socket.bufferedAmount < rate * 30) {
      socket.send(frame);
    } else cancel();
  }
  function finish() {
    if (closed || finishing) return;
    finishing = true;
    clearTimeout(timer);
    timer = setTimeout(cancel, 35000);
    if (ready) socket?.send("finish");
  }
  async function connect() {
    timer = setTimeout(cancel, 30000);
    const url = new URL(path, location.href);
    url.protocol = location.protocol === "https:" ? "wss:" : "ws:";
    if (process.env.NODE_ENV === "development") {
      const response = await fetch(path, { method: "POST", signal: AbortSignal.timeout(15000) });
      if (!response.ok) return cancel();
      url.href = (await response.json()).url;
    }
    if (closed) return;
    socket = new WebSocket(url);
    socket.onopen = () => socket?.send(JSON.stringify(start));
    socket.onclose = socket.onerror = cancel;
    socket.onmessage = ({ data }) => {
      if (closed) return;
      try {
        const message = JSON.parse(data);
        if (message.type === "ready" && !ready) {
          ready = true;
          if (!finishing) clearTimeout(timer);
          for (const frame of queue.splice(0)) push(frame);
          if (finishing) socket?.send("finish");
        } else if (message.type === "draft") {
          draft(message.text);
        } else if (message.type === "final" && finishing) {
          close();
          resolve(message);
        } else cancel();
      } catch { cancel(); }
    };
  }
  void connect().catch(cancel);
  return {
    start, cancel, result,
    async attach(source: MediaStreamAudioSourceNode) {
      try {
        await source.context.audioWorklet.addModule("/audio/stt-capture.js");
        if (closed) return;
        capture = new AudioWorkletNode(source.context, "stt-capture", {
          numberOfOutputs: 0, processorOptions: { rate },
        });
        capture.onprocessorerror = cancel;
        capture.port.onmessage = ({ data }) => data === "end" ? finish() : push(data);
        source.connect(capture);
      } catch { cancel(); }
    },
    stop() {
      if (closed) return;
      if (!capture) return cancel();
      clearTimeout(timer);
      timer = setTimeout(cancel, 3000);
      capture.port.postMessage("stop");
    },
    async replay(blob: Blob) {
      try {
        const decoded = await new OfflineAudioContext(1, 1, rate).decodeAudioData(await blob.arrayBuffer());
        const pcm = await audioBufferSliceToWavBlob(decoded, 0, decoded.length).slice(44).arrayBuffer();
        const frame = rate * 0.16;
        const began = performance.now();
        for (let i = 0; i < pcm.byteLength && !closed; i += frame) {
          push(pcm.slice(i, i + frame));
          await new Promise(r => setTimeout(r, began + (i + frame) * 500 / rate - performance.now()));
        }
        finish();
      } catch { cancel(); }
      return result;
    },
  };
}
