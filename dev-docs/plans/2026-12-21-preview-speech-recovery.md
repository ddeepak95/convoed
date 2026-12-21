# Recover from silent tutor speech

## Goal

Keep the tutor reply usable when a speech connection fails. Two local template
previews recorded zero audio bytes as successful when closed before playback.

## Approach

- Reject empty speech and record interrupted sessions that close before the
  first audio as failed. Preserve metering for delivered audio.
- Surface automatic speech failure on the affected reply. Show its transcript
  and offer a speech-only retry through the existing metered TTS endpoint.
  Preserve normal playback, intentional silence and native voice settings.
- Keep the configured model and credentials. No database migration, provider
  switch or replay of the conversation request.

## Verification

Exercise local simulated WebSocket success, empty output and interruption.
Check the retry controls, AI metering, TypeScript and related tests. Live
provider reachability and developer playback review are separate checks.
