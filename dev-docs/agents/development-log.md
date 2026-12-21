# Development log

Add one short entry per meaningful change in the same pull request, newest first. Group related edits. Skip routine formatting and exploratory work. Record the date, change, reason, verification and open issues. Link the plan, PR or commit when available. Keep sensitive data out of entries.

## 2026-12-21 — Organize agent documentation

- **Changed** — Added an agent index, eight guides and a [planning workflow](../plans/2026-12-21-agent-documentation.md). Sorted existing files into [guides](../guides/), [plans](../plans/) and [assets](../assets/). Retired four superseded plans covering UI cleanup, metadata, Cartesia and ElevenLabs.
- **Reason** — Keep instructions short and separate current workflows from historical proposals. Updated the model selection guide to use the metered gateway.
- **Testing workflow** — Reserve full automated runs for delivery. During development, use focused checks only as needed and leave visual and flow checks to the developer.
- **Verification** — Accounted for 32 original files and checked 124 local Markdown links. Source and tooling changes only update paths. ESLint, TypeScript, locale and AI metering checks, the build, 240 database tests and the public API and concurrency tests passed.
- **Open issues** — One chatbot rendering test expects `aria-label="Send"` on a button with visible Send text. It also fails on unchanged `main` at `01f5019`. Applied migration comments retain their original paths. Look up those filenames under `dev-docs/plans/` or `dev-docs/guides/`.
