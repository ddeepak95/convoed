import type WebSocket from "ws";
import { z } from "zod";
import { liveSampleRate, type LiveSttInput, type LiveTranscript } from "./liveTypes";

const startSchema = z.object({
  modelId: z.string().max(100),
  language: z.string().min(1).max(32),
  supportLanguage: z.string().max(32).optional(),
  submissionId: z.string().min(1).max(100),
  sessionId: z.uuid(),
  attemptId: z.uuid(),
});
export type StreamStart = z.infer<typeof startSchema>;
type Run = (start: StreamStart, input: LiveSttInput) => Promise<LiveTranscript>;

export function attachRelay(socket: WebSocket, run: Run) {
  const controller = new AbortController();
  let stream: Parameters<LiveSttInput["ready"]>[0] | undefined;
  let started = false;
  let finishing = false;
  let bytes = 0;
  let rate = 0;
  let openedAt = 0;
  const send = (event: unknown) => {
    if (socket.readyState === socket.OPEN) socket.send(JSON.stringify(event));
  };
  const timeout = setTimeout(() => fail(), 30000);
  const lifetime = setTimeout(() => fail(), 285000);
  function cancel() {
    clearTimeout(timeout);
    clearTimeout(lifetime);
    controller.abort();
  }
  function fail() {
    cancel();
    send({ type: "error" });
    socket.close(1011);
  }
  socket.once("error", cancel);
  socket.once("close", cancel);
  socket.on("message", (data, binary) => {
    try {
      if (controller.signal.aborted || finishing) return;
      if (!started) {
        if (binary) return fail();
        const start = startSchema.parse(JSON.parse(data.toString()));
        started = true;
        openedAt = Date.now();
        rate = liveSampleRate(start.modelId);
        void run(start, {
          language: start.language, supportLanguage: start.supportLanguage, signal: controller.signal,
          ready(session) {
            clearTimeout(timeout);
            stream = session;
            send({ type: "ready" });
          },
          draft(text) { send({ type: "draft", text }); },
        }).then(result => {
          cancel();
          send({ type: "final", ...result });
          socket.close();
        }).catch(fail);
        return;
      }
      if (!stream) return fail();
      if (!binary) {
        if (data.toString() !== "finish") return fail();
        finishing = true;
        stream.finish();
        return;
      }
      if (!Buffer.isBuffer(data) || !data.length || data.length % 2 || data.length > rate / 2) return fail();
      bytes += data.length;
      // Allow a bounded startup backlog while the browser negotiates the connection.
      if (bytes > (Date.now() - openedAt + 15000) * rate / 500) return fail();
      stream.write(data);
    } catch { fail(); }
  });
}
