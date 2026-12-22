# Development log

Add one short entry per meaningful change in the same pull request, newest first. Group related edits. Skip routine formatting and exploratory work. Record the date, change, reason, verification and open issues. Link the plan, PR or commit when available. Keep sensitive data out of entries.

## 2026-12-22 - Conversation credit calculator

- Made calculator estimates shareable through the students, conversations and exchanges query parameters. Added round-trip and invalid input tests.

- Added a [conversation calculator](../plans/2026-12-22-credit-calculator.md) at `/tools/conversation-calculator` with direct public access and a `noindex` directive. Three estimates include shared preparation and additional AI interactions, with purchases in 7,000-credit packs at $10 each. Targeted tests, ESLint and TypeScript passed. Visual and interaction checks remain with the developer.

## 2026-12-22 - Quick Start videos

- Made the Introduction the docs homepage, redirected the old URL and removed the duplicate header link. Verified the built homepage video, navigation and guide links after typechecking.
- Restored the introductory video and guide index at `/docs/intro`. Added a separate Getting Started walkthrough and verified the three videos and cross-links in the generated docs. TypeScript and the docs build passed.
- Replaced the docs homepage illustration with the short video and added Quick Overview to the navigation and sidebar. TypeScript and the docs build passed. Verified the video IDs in all three generated pages.
- Added the two-minute overview to the docs homepage, the detailed walkthrough to Getting Started and the introduction to the website homepage. Verified the generated docs pages with an isolated Docusaurus cache, both TypeScript checks and landing page lint.
- Reframed the overview to keep the spoken exchange steady and show the full feedback panel. Checked all 24 callouts in rendered frames and verified unchanged narration timing and runtime.
- Recorded [two Quick Start walkthroughs](../plans/2026-12-22-quick-start-videos.md) with local demo classes. Verified both submissions and added Deepak narration, spoken examples, captions and timed button outlines. The [1:39 overview](../plans/short_script.md) uses normal-speed narration, pauses and a template recap before the closing. Regenerated four voiceovers from the Clueso edits and verified timing in the 7:39 walkthrough. The [revised script](../plans/script.md) adds narrated transitions, AI configuration, context, student sign-in and feedback editing. Existing Pari M recordings supply the student voice because fresh synthesis was unavailable.

## 2026-12-22 - Activity Edit and route audit

- [Phase 4](../plans/2026-12-22-navigation-performance.md) inventories 78 pages and 54 handlers. Parallel editor reads, deferred dialogs and tab-specific institution reads reduce first-visit work. Local Chromium verified Students, editor retry, preview focus and representative teacher, student and administrator paths. Survey creation redirected under the fixture policy. Frame timing corrected the repeat template estimate to a 346 ms local median.

## 2026-12-22 - Template preview focus

- Preview setup focuses Start preview when available and the dialog title when setup is incomplete. Keyboard verification remains with the developer.

## 2026-12-22 - Navigation performance

- [Phase 3](../plans/2026-12-22-navigation-performance.md) guarded Students against delayed group updates, warmed local chat handlers and added first-response guidance. Selected checks passed including 99 application tests and 243 local SQL assertions. Browser verification of the Students interaction remains with the developer.

- [Phase 2](../plans/2026-12-22-navigation-performance.md) removed class filter round trips, reused class content, added selective prefetching and deferred grading and analytics. Local SQL and focused checks passed. Browser flicker and production timings remain unverified.

- Added [navigation feedback](../plans/2026-12-22-navigation-performance.md), deferred template library and preview work, and reduced repeated queries. Query count and loading state tests passed. Cold and repeat browser timings remain with the developer.

## 2026-12-22 - ConvoEd Docs

- Aligned header and sidebar destinations and active sections. TypeScript and the production build passed. Verified matching links and one active header item across all eight generated docs routes.

- Simplified the homepage and seven guides into [quick references](../plans/2026-12-22-convoed-docs.md). TypeScript, production build, sidebar order, six thumbnail mappings and internal links passed. Visual review remains pending.

- Condensed the [six tutorials](../plans/2026-12-22-convoed-docs.md) around the recorded workflows and app labels, leaving demo names in the videos. Added actual YouTube thumbnails. TypeScript, build, internal links, thumbnail availability, fallback and player mappings passed. Browser playback remains unchecked.

- Updated the homepage to explain teacher-designed conversations and guide each audience to its tutorials. TypeScript passed and the local server served the new copy.

- Expanded the overview with activity types and teacher guide descriptions. Added click-to-play ConvoEd previews to keep channel icons off the initial page. TypeScript, build and six preview and player URL checks passed. Browser playback remains unchecked.

- Prepared [six guides](../plans/2026-12-22-convoed-docs.md) in the docs submodule with platform branding and a shared video player. Matched all six uploads by YouTube title and verified each built page embeds its intended video. TypeScript, production build, generated page order and player fixtures passed. Playback and visual review remain pending.

## 2026-12-22 - Class invitations, student activities and ConvoEd overview

- Added Deepak narration and captions to both edited [tutorials](../plans/2026-12-22-convoed-video-series.md), synced the recorded student exchange and restored callouts after retiming. Checked sampled frames and both timelines. Continuous audio playback remains unchecked.
- Combined the overview title and narration on the first screen. Animated the homepage speech bubbles, learning goal and follow-up exchange. Kept the separate silent card hidden for reversibility. Checked speech onset, rendered frames and active clip timing.

- Prepared [three editable Clueso drafts and scripts](../plans/2026-12-22-convoed-video-series.md). Verified local enrollment and recorded workflows. Added Deepak narration, classroom audio and captions to Introducing ConvoEd only. Revised its opening to explain the teaching assistant with culturally neutral graphics. Checked source speech timings, rendered frames and unchanged later clips. Continuous audio playback remains unchecked.

## 2026-12-22 - Video narration guidance

- Updated the [video guide](../guides/video-production.md) and [Science 101 plan](../plans/2026-12-21-create-activity-manage-submissions-video.md) to let visible actions carry routine steps. Kept the original introduction and seven requested lines, and expanded the explanation of class context. Expanded multilingual guidance with the Hindi example on screen. Added a transition from the expected answer to Settings. Retimed four highlights and reframed Publish to clear the captions. Realigned the recorded reading highlights, waveform and playback buttons. Verified unchanged audio, rendered frames and the 5:16 timeline. Continuous playback with sound remains unchecked.

## 2026-12-22 - Video title typography

- Updated the [video production guide](../guides/video-production.md) to use Rubik Medium for opening and closing titles. Verified the Science 101 opening title, original logo-only outro and unchanged Inter caption font.

## 2026-12-22 - Shorter feedback walkthrough

- Cut the [Science 101 feedback section](../plans/2026-12-21-create-activity-manage-submissions-video.md) from 33 to 15 seconds and omitted saving a draft. Verified the revised Deepak narration, score release and preserved closing on the 5:57 timeline.

## 2026-12-21 - Creating Activities and Managing Submissions

- Recorded the [Science 101 walkthrough](../plans/2026-12-21-create-activity-manage-submissions-video.md) from AI creation through individual score release. Verified Hindi guidance, replay of both voices and the saved feedback edit. Replaced the two student lines with ElevenLabs Pari M in the video. Verified captions, the original assistant audio source and the unchanged 6:15 timeline.

## 2026-12-21 - Video tutorial guide

- Linked the [video tutorial guide](../guides/video-production.md) from the agent guide index. It covers audio approvals and the saved Deepak voice verified on all four narrated sections of the Activity Templates tutorial.

## 2026-12-21 - Activity Templates tutorial

- Refined the [Mission Control tutorial](../plans/2026-12-21-activity-templates-video.md) with four continuous walkthrough sections around the recorded student conversation. Checked the Deepak narration timing, guidance highlights, referral, stopping rule and picker in sample frames. The editable project remains unexported.

## 2026-12-21 - Read-only activity details

- Replaced disabled forms in [Content and Config](../plans/2026-12-21-read-only-activity.md) with selectable values, expandable multimodal settings and points in question headers. Rendering tests cover conditional settings, public activities and legacy data. Visual review remains with the developer.

## 2026-12-21 - Activity form layout

- [Activity forms](../plans/2026-12-21-activity-form-layout.md) show language and file uploads in Content, apply class language locks on save, and group ratings after feedback. Clicking a blocked Dynamic switch explains where to enable uploads. Authoring and display tests cover the changes. Visual checks remain with the developer.

## 2026-12-21 — Class settings visibility

- Limited [Groups and four inherited settings](../plans/2026-12-21-class-settings-visibility.md) to institution and platform admins in Class Settings. Write permissions are unchanged. Role tests cover both child override states. Visual checks remain with the developer.

## 2026-12-21 - Secondary-language help removed

- Removed [secondary-language assistance](../plans/2026-12-21-remove-language-support.md) from authoring, conversations and feedback. Existing settings are ignored and cleaned on save. Regression tests cover old templates, primary-language speech and feedback. Visual checks remain with the developer.

## 2026-12-21 — Public activity links

- Added [public access confirmation and inline sharing](../plans/2026-12-21-activity-public-link.md). New activities generate their public ID before saving so the link appears and copies immediately. Browser confirmation, clipboard permissions and native sharing remain for developer review.

## 2026-12-21 — Magic Create template defaults

- [Updated template generation](../plans/2026-12-21-magic-template-defaults.md) to leave optional actions off unless requested or essential and encourage shorter tutor replies and greetings. All ten template authoring tests passed. Live model output remains unverified.

## 2026-12-21 — Final learner transcripts

- Hid draft learner text in recorded and hands-free multimodal conversations. Live transcription, failure notices and final messages remain available. Added a regression test for partial and final speech events.

## 2026-12-21 — Hands-free reconnect after sleep

- [Recovered interrupted Live connections](../plans/2026-12-21-realtime-reconnect.md) by retrying outstanding usage and releasing only the original lease. Mocked wake, network failure and stale lease tests passed. Device lock and unlock remain untested.

## 2026-12-21 — First greeting latency

- [Prepared spoken greetings](../plans/2026-12-21-voice-latency.md#first-greeting) before Start and overlapped speech connection setup with conversation reset. Added separate greeting timings. Socket ordering, cancellation and timing tests passed. Real-provider timings remain unmeasured.

## 2026-12-21 — Streaming feedback

- [Streamed spoken feedback](../plans/2026-12-21-voice-latency.md#spoken-feedback) after saving the assessment. Removed transcript matching and retained rubric checks. Mocked audio and grading tests passed. Browser playback and real providers remain unverified.

## 2026-12-21 — Recording controls

- Removed the Cancel recording button to simplify the learner controls. Send, retry and automatic cleanup are unchanged. Checked the component with ESLint.

## 2026-12-21 — Voice turn latency

- [Prepared tutor turns](../plans/2026-12-21-voice-latency.md) during recording, streamed native Gemini input and moved recording conversion off the live Send path. Added local timing percentiles. Mocked streaming, cancellation, retry and synthesis checks passed. Real provider timings and browser flows remain unverified.

## 2026-12-21 — Live speech recognition

- Added [live transcription](../plans/2026-12-21-cartesia-ink-2.md) across five providers including Cartesia Ink Preview. Removed duplicate bilingual calls. Passed 48 targeted tests including nine mocked model streams, checked local relay rejection and passed 38 local SQL checks. Live provider accounts and visual flows remain untested. Ink Preview uses the Ink-2 rate as an estimate.

## 2026-12-21 ? Template feedback defaults

- Added [optional grading for multimodal templates](../plans/2026-12-21-template-feedback.md) with activity overrides and matching previews. Passed 21 targeted tests and 243 local SQL checks. Apply `20261221094240_template_feedback_default.sql` at release.

## 2026-12-21 — Manual pull request review

- Disabled the owner approval workflow and removed its definition and setup instructions. Verified that GitHub still requires a PR for `main` with zero required approvals. Checked documentation links.

## 2026-12-21 — Pull request handoff

- Agents now stop after sharing the open PR and check results. The developer handles review, merge and release. Checked the [handoff instructions](deployment.md) and documentation links.

## 2026-12-21 — Silent tutor speech

- Empty speech requests now fail metering. Affected replies show text and a speech-only retry where available. See the [plan](../plans/2026-12-21-preview-speech-recovery.md).
- Local simulated voice and rendering tests passed. Live speech connectivity timed out. Playback review remains pending.

## 2026-12-21 — Magic Create entry

- New activities and templates offer manual creation only on the first automatic opening. OK shrinks the completion dialog into Magic Edit. Clicking the footer button reverses the motion. See the [plan](../plans/2026-12-21-magic-create-entry.md).
- Targeted commit checks passed, including authoring and dialog tests. Visual and keyboard review remain with the developer.

## 2026-12-21 — Conditional template guidance

- Grouped the language support directive with its status and hid saved directives and action guidance while disabled. An empty enabled directive shows the system default notice.
- `npm run check:commit` passed, including all eleven template tests. Visual review remains with the developer.

## 2026-12-21 — Language support in the template editor

- Matched the multimodal action cards. The editor shows and validates the directive only while language support is enabled, preserving its text when hidden.
- Fixed a syntax error caught by lint. Commit checks passed with 23 tests. Visual review remains with the developer.

## 2026-12-21 — Activity authoring and dynamic questions

- Retired the standalone rubric generator. Magic Create uses existing template prompts and feedback criteria. Dynamic question generation requires file submission. See the [plan](../plans/2026-12-21-magic-create-consolidation.md).
- Refreshed Next.js route types after removing the endpoint. Commit checks passed with AI metering validation, 21 authoring and display tests and one provider test. Live AI and browser flows remain unverified.

## 2026-12-21 — Template viewer layout

- Grouped multimodal details under interaction type, separated settings with distinct backgrounds and added compact rows and scrollable monospace prompts. See the [viewer plan](../plans/2026-12-21-read-only-display-components.md).
- `npm run check:commit` passed, including ten template tests. Browser checks for contrast, wrapping and keyboard scrolling remain with the developer.

## 2026-12-21 — Read-only template viewer

- Added [shared display components](ui-conventions.md#read-only-views) for template dialogs and detail pages. Viewers show inline multimodal defaults and focus the dialog title on open. See the [plan](../plans/2026-12-21-read-only-display-components.md).
- `npm run check:commit` passed after correcting the test fixture and ES2017 regex compatibility. All nine template tests passed. Visual and keyboard checks remain with the developer.

## 2026-12-21 — Multimodal settings in template views

- Enabled the settings gear in read-only multimodal templates so viewers can inspect conversation, input and speech defaults without changing them.
- `npm run check:commit` passed. Dialog interaction remains for developer review.

## 2026-12-21 — Class activity templates

- Moved template management to class headers for teachers and admins so co-teachers can reach it without Settings. See the [plan](../plans/2026-12-21-class-activity-templates.md).
- Removed duplicate View buttons and added a pointer and hover highlight to clickable template cards.
- `npm run check:commit` passed, including four template authoring tests. Visual and navigation checks remain with the developer.

## 2026-12-21 ? Portable owner review

- Removed hardcoded account and repository names so forks use their own owner and default branch. See the [plan](../plans/2026-12-21-owner-merge.md).
- Eight simulated event checks, Bash syntax and documentation links passed. Live verification requires a new authorized PR.

## 2026-12-21 — Owner auto-merge

- Added an owner review workflow so verified owner changes could use native auto-merge while retaining PR review rules.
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
