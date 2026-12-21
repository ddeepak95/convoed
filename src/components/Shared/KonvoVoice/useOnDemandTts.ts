"use client";

import React from "react";
import { requestSpeechAudio } from "@/lib/konvo-voice/speech/requestSpeechAudio";
import type { TtsConfig } from "./ActionCard";

/**
 * On-demand (tap-to-hear) TTS playback for a piece of text. Synthesizes via
 * `/api/multimodal/tts`, wrapping raw PCM in a WAV container so it's playable,
 * then plays it. Used by the `on_demand` speech-output mode (per-message play
 * button) and the suggested-response card. Each call re-synthesizes — this is a
 * lightweight, non-persisted playback (see plan §4c for the persisted variant).
 */
export function useOnDemandTts(ttsConfig?: TtsConfig) {
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [played, setPlayed] = React.useState(false);
  const [error, setError] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const requesting = React.useRef<AbortController | null>(null);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);

  const stop = React.useCallback(() => {
    requesting.current?.abort();
    requesting.current = null;
    setLoading(false);
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.pause();
      URL.revokeObjectURL(audioRef.current.src);
      audioRef.current = null;
    }
    setIsPlaying(false);
  }, []);
  React.useEffect(() => stop, [stop]);

  const play = React.useCallback(
    async (text: string) => {
      if (!ttsConfig || !text.trim() || requesting.current) return;

      if (audioRef.current && !audioRef.current.paused) {
        stop();
        return;
      }

      const controller = new AbortController();
      requesting.current = controller;
      setLoading(true);
      setError(false);
      try {
        const blob = await requestSpeechAudio(ttsConfig, text, controller.signal);
        if (controller.signal.aborted) return;
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        audioRef.current = audio;
        audio.onended = stop;
        await audio.play();
        if (!controller.signal.aborted) {
          setIsPlaying(true);
          setPlayed(true);
        }
      } catch {
        if (controller.signal.aborted) return;
        stop();
        setError(true);
      } finally {
        if (requesting.current === controller) {
          requesting.current = null;
          setLoading(false);
        }
      }
    },
    [ttsConfig, stop],
  );

  return { isPlaying, played, loading, error, play, stop, audio: isPlaying ? audioRef.current : null };
}
