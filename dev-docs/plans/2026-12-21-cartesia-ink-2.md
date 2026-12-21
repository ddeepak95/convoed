# Live transcription and Cartesia Ink Preview

Stream the learner's microphone while recording, show a temporary draft and submit only on Send. Replace Ink-2 file replay. Remove all double transcription and model selection of transcript candidates while retaining support-language replies and historical data.

- Add Ink Preview, Gemini Transcribe Live 1, GPT-Live-Transcribe, Scribe v3 Live and Saaras v4. Stream Ink-2, Ink Whisper, GPT-4o Mini Transcribe and Saaras v3 with their existing IDs. Preserve file-only models, defaults and direct audio.
- Share a server WebSocket handler between a Next.js Vercel route and local development. Authorize the assignment and attempt, resolve credentials through the metered gateway and account for each stream once. Keep credentials server-side.
- Tap the recorder's microphone with an AudioWorklet, buffer startup frames and finalize on Send. Keep the recorded blob locally for explicit retry with the same model after a failure. Warn about replay time and charges.
- Verify protocol adapters, single-pass behavior, cancellation, metering, locale coverage, authorization and local socket transport. Run targeted commit checks. Developer verifies live provider accounts and visual flows.
