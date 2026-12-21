import type { SpeechUsage } from "./types";

export interface LiveSttInput {
  language: string;
  supportLanguage?: string;
  signal: AbortSignal;
  ready: (stream: { write(pcm: Buffer): void; finish(): void }) => void;
  draft: (text: string) => void;
}

export interface LiveSttProgress extends SpeechUsage {
  audioMs: number;
}

export interface LiveTranscript {
  text: string;
  invocationId: string | null;
  aiMetadata: { aiKeySource: string; aiProvider: string; aiModelId: string };
}

export function liveSampleRate(modelId: string) {
  return modelId.startsWith("openai-") ? 24000 : 16000;
}
