# Development log

Add one short entry per meaningful change in the same pull request, newest first. Group related edits. Skip routine formatting and exploratory work. Record the date, change, reason, verification and open issues. Link the plan, PR or commit when available. Keep sensitive data out of entries.

## 2026-12-21 ? Portable owner review

- Removed hardcoded account and repository names so forks use their own owner and default branch. See the [plan](../plans/2026-12-21-owner-merge.md).
- Eight simulated event checks, Bash syntax and documentation links passed. Live verification requires a new authorized PR.

## 2026-12-21 — Owner auto-merge

- Added an [owner review workflow](deployment.md#owner-auto-merge) so verified owner changes can use native auto-merge while retaining PR review rules.
- Check the [plan](../plans/2026-12-21-owner-merge.md) and PR #110 for verification. GitHub decides whether a bot review satisfies protection.

## 2026-12-21 — Select tests by change

- **Changed** — Added [commit and merge checks](testing.md) with dry runs and explicit suite selection. See the [plan](../plans/2026-12-21-selective-testing.md).
- **Reason** — Keep routine commits fast, include previously unregistered tests before merge and avoid duplicate SQL and metering runs.
- **Verification** — The commit runner passed link checks, ESLint, TypeScript and 20 focused tests. Checked the newly covered test groups separately and inspected the merge dry run. The full merge run is deferred until merge preparation.
- **Limitations** — Filename matching can miss indirect dependencies. Add relevant suites explicitly for shared code.

## 2026-12-21 — Label the shared Send button

Added `aria-label="Send"` to the text-only assessment button to match the other send controls. All 16 tests in `npm run test:chatbots` passed, including the previously failing rendering test.

## 2026-12-21 — Clarify documentation and database responsibilities

Require updates to affected documentation in the same PR. Keep development writes local and limit production migrations to changes explicitly approved for merge and merged into `main`. Checked the release instructions and links.

## 2026-12-21 — Consolidate setup guides

Moved [development setup](../guides/development-setup.md) and [Supabase setup](../guides/supabase-setup.md) alongside the other developer guides so the root README remains the quick start. Checked local links, section anchors and references to the previous filenames.

## 2026-12-21 — Organize agent documentation

- **Changed** — Added an agent index, eight guides and a [planning workflow](../plans/2026-12-21-agent-documentation.md). Sorted existing files into [guides](../guides/), [plans](../plans/) and [assets](../assets/). Retired four superseded plans covering UI cleanup, metadata, Cartesia and ElevenLabs.
- **Reason** — Keep instructions short and separate current workflows from historical proposals. Updated the model selection guide to use the metered gateway.
- **Testing workflow** — Reserve full automated runs for delivery. During development, use focused checks only as needed and leave visual and flow checks to the developer.
- **Verification** — Accounted for 32 original files and checked 124 local Markdown links. Source and tooling changes only update paths. ESLint, TypeScript, locale and AI metering checks, the build, 240 database tests and the public API and concurrency tests passed.
- **Open issues** — One chatbot rendering test expects `aria-label="Send"` on a button with visible Send text. It also fails on unchanged `main` at `01f5019`. Applied migration comments retain their original paths. Look up those filenames under `dev-docs/plans/` or `dev-docs/guides/`.
