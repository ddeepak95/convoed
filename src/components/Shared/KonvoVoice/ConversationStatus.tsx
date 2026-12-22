"use client";

import { useEffect, useState } from "react";
import { Loader2, Mic, RefreshCw, Sparkles } from "lucide-react";

const labels = {
  preparing: "Preparing your activity…",
  starting: "Starting your conversation…",
  greeting: "Your tutor is preparing the first response…",
  replying: "Preparing a response…",
  reconnecting: "Reconnecting…",
  listening: "Listening…",
  transcribing: "Converting your speech to text…",
};

export type ConversationPhase = keyof typeof labels;

export function waitHint(phase: ConversationPhase, elapsedMs: number) {
  if (phase === "listening" || elapsedMs < 5000) return "";
  if (elapsedMs >= 15000) return "This is taking longer than usual. Keep this page open while you wait.";
  if (phase === "starting" || phase === "greeting") return "The first response can take a little longer.";
  return "Please keep this page open.";
}

export function ConversationStatus({ phase }: { phase: ConversationPhase }) {
  // Keep one clock across connection setup and the first reply.
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const slow = setTimeout(() => setElapsed(5000), 5000);
    const extended = setTimeout(() => setElapsed(15000), 15000);
    return () => {
      clearTimeout(slow);
      clearTimeout(extended);
    };
  }, []);
  const hint = waitHint(phase, elapsed);
  const Icon = phase === "listening" ? Mic : phase === "reconnecting" ? RefreshCw
    : phase === "greeting" || phase === "replying" ? Sparkles : Loader2;
  return (
    <div role="status" aria-live="polite" aria-atomic="true"
      className="flex max-w-full items-start gap-3 self-start rounded-2xl rounded-bl-sm border bg-background px-4 py-3 text-sm shadow-sm">
      <Icon aria-hidden className={Icon === Mic ? "mt-0.5 size-4 shrink-0 text-red-500 motion-safe:animate-pulse"
        : Icon === Sparkles ? "mt-0.5 size-4 shrink-0 text-primary motion-safe:animate-pulse"
          : "mt-0.5 size-4 shrink-0 text-primary motion-safe:animate-spin"} />
      <div>
        <p className="font-medium">{labels[phase]}</p>
        {hint && <p className="mt-1 max-w-sm text-xs text-muted-foreground">{hint}</p>}
      </div>
    </div>
  );
}
