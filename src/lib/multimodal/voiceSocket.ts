export async function voiceSocketUrl(path: string) {
  const url = new URL(path, location.href);
  url.protocol = location.protocol === "https:" ? "wss:" : "ws:";
  if (process.env.NODE_ENV === "development") {
    const response = await fetch(path, {
      method: "POST",
      headers: { "x-voice-socket": "1" },
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error("Socket unavailable");
    url.href = (await response.json()).url;
  }

  return url;
}

export async function captureVoice(
  source: MediaStreamAudioSourceNode,
  rate: number,
  closed: () => boolean,
  cancel: () => void,
  finish: () => void,
  push: (frame: ArrayBuffer) => void,
) {
  await source.context.audioWorklet.addModule("/audio/stt-capture.js");
  if (closed()) return;
  const capture = new AudioWorkletNode(source.context, "stt-capture", {
    numberOfOutputs: 0,
    processorOptions: { rate },
  });
  capture.onprocessorerror = cancel;
  capture.port.onmessage = ({ data }) => (data === "end" ? finish() : push(data));
  source.connect(capture);

  return capture;
}
