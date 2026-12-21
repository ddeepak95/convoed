# Voice turn latency

Reduce Send to first playback while preserving explicit Send, usage attribution, cancellation and manual retry.

- Start live recognition alongside microphone setup. Use the recorder stop event for the complete clip and convert to WAV only when required for upload or batch recognition.
- Prepare the authenticated tutor turn over an app WebSocket during recording. Reuse the turn route, server credentials and streaming event parser. Wait for the submitted transcript before retrieval or text generation. Overlap synthesis connection setup with finalization.
- Stream 16 kHz PCM to native Gemini Live with manual activity boundaries. Cancel discards drafts. Keep file uploads for models requiring complete files.
- Preserve ordered playback, shorten safe fallback speech chunks and keep Gemini synthesis to one request. Track rolling development p50 and p95 by voice configuration.
- Verify with targeted recording, provider, turn transport and speech tests, type checks and lint. Compare browser timings with real provider credentials during developer flow checks. No production deployment.

## Spoken feedback

Keep rubric scoring, saved assessment ordering and access checks. Remove spoken transcript matching, so narration can differ from written feedback. Deliver native 24 kHz PCM after the saved result, retain the complete WAV for storage and replay, and play fallback PCM as metered synthesis produces it. Test early audio, split frames and interruption without repeating speech or evaluation.

## First greeting

Use a short-lived prepared turn for automatic spoken greetings once the attempt and voice configuration are ready. Begin authentication and model resolution on load. Start connects supported speech sockets in parallel with the existing reset. Wait for reset to settle before releasing the empty-history greeting for inference or persistence. Preserve hands-free startup and the ordinary POST fallback. Separate Start-to-playback from Send timings and include the reset interval. Verify with socket gating, cancellation, fallback and timing tests.
