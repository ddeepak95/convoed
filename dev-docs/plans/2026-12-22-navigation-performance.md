# Navigation performance

Improve feedback across authenticated routes and reduce cold template loads. One local dev trace showed 3.06 seconds compiling a 3.98 second template request. The longer reported delay remains unmeasured.

- Track internal links and router transitions in the root layout. Keep navigation and cached refreshes nonblocking. Add route fallbacks for teacher and student class pages and template management.
- Defer preview, detail and library code. Read only the active library source and reuse the server-resolved institution. Preserve authorization, cache invalidation and navigation semantics.
- Use the local Next trace to compare compilation and request times without recording identifiers. Enable development filesystem caching for restarts. Avoid speculative full route fetches until production timings justify them.
- Verify TypeScript, lint, template regressions, query counts and progress cleanup. Developer checks cold and repeat navigation, keyboard, cancellation and slow networks on local and production builds.

## Phase 2 - Class, Activity and Settings

- Resolve group selection from the URL and loaded groups. Use native history for client-only state and retain server navigation for Settings data. Keep the teacher header visible and render class read placeholders inline.
- Load groups and class placements concurrently, derive ordered group lists, handle the Supabase row cap, and seed the class SWR cache from the verified server result.
- Split secondary tabs, preview and duplication dialogs. Load AI analytics and funding history only on the analytics tab. Reuse the verified class row for settings permissions and parallelize role lookups without changing precedence.
- Prefetch class and activity destinations on intent and the two visible class shortcuts during idle time. Skip constrained connections. Preserve server checks and avoid speculative data reads through SWR.
- Test group and query behavior, read counts, permissions, prefetch limits and cache invalidation. Compare cold and repeat Next trace durations separately from developer browser checks for feedback, deep links and keyboard navigation. No production timing claim until measured.

## Phase 3 - Students and first tutor response

- Keep primary tab changes with the teacher class page. Unmount inactive panels, warm Students on intent and prevent delayed group selection from overwriting a Students URL.
- Compile turn and speech transcription handlers early with development-only HEAD requests. Share pending preparation, parallelize independent authorized lookups, and keep reset ahead of generation. Do not reserve extra attempts or generate a greeting before Start.
- Use accessible chat status messages for preparation, first reply, extended waits, transcription and reconnects. Retain existing turn retry and quota rules. Compare local preparation, first text and playback timing without logging learner content.
- Verify navigation races, status deadlines, warm-up deduplication, attempt safety, speech recovery, reconnect and metering. Browser interaction remains with the developer.

### Verification notes

Two development log samples showed 10.57 s and 1.25 s from Start to first text arrival, and 11.11 s and 1.57 s to estimated speech onset. The second sample recorded 2.49 s of attempt preparation before Start. These observations have different compilation and cache conditions. They do not measure production performance.

Local warm-up handlers returned HTTP 204. Selected checks passed including the late group query guard, wait thresholds, route warm-up, speech recovery, reconnect and local database tests. Developer checks remain for selecting Students while groups load, switching back to the previous group, hands-free chat, permission denial and slow connections.

## Phase 4 - Route inventory and editor latency

Inventory all pages and API handlers against local development traces. Measure representative slow routes in isolated browser contexts with local fixtures, including Activity Edit from the class list and detail page. Keep fixture credentials, content and identifiers out of the report. Avoid mutations, paid provider calls and external traffic.

Prioritize Activity Edit. Start class and assignment reads together, reuse verified activity details, preserve attachment loading and prevent background refreshes from resetting edits. Defer optional editor UI. Review institution tab navigation and missing fallbacks. Compare development and production-mode timings and record gaps.

### Local browser results

Headless Chromium used local test accounts and local Supabase. Production mode used the local Next build. Browser request interception blocked external calls and disabled HTTP caching. Repeat visits retained router and SWR state. These single samples include browser automation and selector polling. First visit means a new browser context with a running server, not a fresh compiler or a deployed benchmark.

| Path | Earlier dev ms | Final dev ms | Local production ms |
| --- | ---: | ---: | ---: |
| Teacher class to first activity link | 896 | 875 | 928 |
| Students selected | 81 | 75 | 143 |
| Activity to Options | 888 | 892 | 862 |
| Edit from activity to title input | 1389 | 984 | 928 |
| Repeat Edit | 394 | 310 | 168 |
| Edit from class actions | 1777 | 1279 | 1092 |
| Direct activity creation | 3544 | 3096 | 533 |
| Direct class settings | - | 1077 | 497 |
| Direct template manager | 1637 | 1034 | 345 |
| Direct new template | 1474 | 893 | 827 |
| Direct documents | 1503 | 1504 | 426 |
| Direct chatbot creation | 2251 | 928 | 355 |
| Direct quiz creation | 2054 | 1661 | 1160 |
| Direct learning content creation | 3383 | 1372 | 887 |
| Student activity URL committed | - | 1436 | 175 |

- The earlier development trace included a 2654 ms edit request with 1718 ms of compilation, followed by 412 ms for attachments. The final development click showed progress after 22 ms, with 21 browser requests through 400 ms after readiness, down from 46. Local production showed progress in 8 ms with 14 requests. Each first edit read attachments once. Repeat edits made one request and no document read. No editor layout shift was observed. A simulated document failure blocked editing, Retry recovered in 222 ms, and an unsaved title remained in place.
- Students stayed selected after the asynchronous reads. Submissions became selected in 79 ms in production mode. Template setup focused Start preview. From the class, template clicks took 896 to 1004 ms across both modes with 8 ms feedback, and the original polling test reported 860 to 873 ms for repeat visits. The frame measurements below supersede this repeat estimate. Settings clicks took 897 to 1294 ms with 2 to 4 ms feedback.
- Also checked sign-in, landing, student settings, administrator and platform dashboards, templates, AI settings, institution tabs and class drill-down. In local production the institution opened in 905 ms and its class settings in 236 ms. A student activity opened without starting an attempt. Survey creation redirected to the class under the existing content policy. The survey editor, save and publish, live provider timing, throttled connections and deployed performance remain unverified.
- The 100 ms feedback goal held on measured primary clicks. Repeat templates met the 500 ms target when measured in the browser. Activity creation exceeded 2.5 seconds in development. One development new-template sample had an estimated layout shift of 0.593. Investigate that shift before increasing preload volume. Historical slow AI and file responses include provider work or streaming and are separate from page navigation.

### Repeat template timing correction

In a follow-up local production run, a click listener started a browser clock. Each animation frame checked for a visible, enabled Preview button with the blocking overlay gone. The next frame provided an estimate of when the button was on screen. The first visit measured 433 ms. Five repeat visits measured 411, 345, 347, 346 and 346 ms, with a median of 346 ms. Progress appeared in 1 to 2 ms on repeats. The route response finished 117 to 170 ms after each repeat click.

The same five visits took 858, 853, 880, 372 and 835 ms using the external polling timer. The timer includes automation overhead and can miss the first visible frame. Use the in-page measure for future comparisons. No application code changed for this retest.

### Route inventory

Static review covers the page or handler file itself. Mode C means a client entry, S a server entry, H a handler. Await and Promise.all counts are source indicators, including event handlers. They do not count network calls. Child components and layouts can do additional work. Loading indicates the nearest route loading boundary. A dash means no boundary or no matching trace.

Local Next development trace spans multiple revisions and cache states. Requests include prefetches, redirects and streamed responses. Times are in milliseconds. The latest matched request and latest compile are separate samples and should not be added. IDs and query strings are omitted.

#### Pages

64 of 78 have request samples.

| Route | Mode | Await / all | Loading | Requests | Last ms | Compile ms |
| --- | --- | --- | --- | ---: | ---: | ---: |
| `/` | S | 0 / 0 | - | 492 | 88 | 657 |
| `/activity-templates/[id]/preview` | S | 4 / 0 | Own | 24 | 1698 | 1880 |
| `/activity/[assignmentId]` | C | 0 / 0 | Own | 291 | 136 | 2165 |
| `/admin` | S | 4 / 0 | Own | 180 | 811 | 589 |
| `/admin/institutions/[id]` | S | 9 / 1 | Parent | 3353 | 802 | 1389 |
| `/admin/institutions/[id]/activity-templates` | S | 3 / 0 | Own | 0 | - | - |
| `/admin/institutions/[id]/activity-templates/[templateId]/edit` | S | 4 / 0 | Parent | 0 | - | - |
| `/admin/institutions/[id]/activity-templates/new` | S | 3 / 0 | Parent | 0 | - | - |
| `/admin/institutions/[id]/classes/[classDbId]` | S | 4 / 1 | Parent | 233 | 557 | 1018 |
| `/admin/institutions/[id]/classes/[classDbId]/activity-templates` | S | 3 / 0 | Own | 1 | 2227 | 562 |
| `/admin/institutions/[id]/classes/[classDbId]/activity-templates/[templateId]/edit` | S | 4 / 0 | Parent | 0 | - | - |
| `/admin/institutions/[id]/classes/[classDbId]/activity-templates/new` | S | 3 / 0 | Parent | 0 | - | - |
| `/admin/institutions/[id]/logs` | S | 5 / 0 | Parent | 0 | - | - |
| `/admin/institutions/[id]/wallets` | S | 1 / 0 | Parent | 0 | - | - |
| `/admin/invites/[token]` | C | 1 / 0 | Parent | 7 | 1944 | 537 |
| `/chatbot/[chatbotId]` | S | 3 / 0 | Own | 311 | 42 | 772 |
| `/login` | S | 0 / 0 | - | 45 | 800 | 708 |
| `/platform` | S | 4 / 1 | Own | 322 | 2943 | 792 |
| `/platform/activity-templates` | S | 2 / 0 | Parent | 541 | 1411 | 1068 |
| `/platform/activity-templates/[id]/edit` | S | 3 / 0 | Parent | 459 | 2387 | 1116 |
| `/platform/activity-templates/new` | S | 1 / 0 | Parent | 3 | 276 | 853 |
| `/platform/ai-settings` | S | 0 / 0 | Parent | 2634 | 96 | 568 |
| `/platform/institutions/[id]` | S | 8 / 1 | Parent | 4523 | 451 | 515 |
| `/platform/institutions/[id]/activity-templates` | S | 3 / 0 | Own | 127 | 1206 | 116 |
| `/platform/institutions/[id]/activity-templates/[templateId]/edit` | S | 4 / 0 | Parent | 4 | 1162 | 1014 |
| `/platform/institutions/[id]/activity-templates/new` | S | 3 / 0 | Parent | 5 | 305 | 1320 |
| `/platform/institutions/[id]/classes/[classDbId]` | S | 4 / 1 | Parent | 816 | 1595 | 927 |
| `/platform/institutions/[id]/classes/[classDbId]/activity-templates` | S | 3 / 0 | Own | 3 | 259 | 1030 |
| `/platform/institutions/[id]/classes/[classDbId]/activity-templates/[templateId]/edit` | S | 4 / 0 | Parent | 0 | - | - |
| `/platform/institutions/[id]/classes/[classDbId]/activity-templates/new` | S | 3 / 0 | Parent | 2 | 408 | 773 |
| `/platform/institutions/[id]/wallets` | S | 1 / 0 | Parent | 15 | 252 | 74 |
| `/platform/logs` | S | 3 / 0 | Parent | 15 | 93 | 664 |
| `/privacy` | S | 0 / 0 | - | 3 | 261 | 26 |
| `/student/classes` | C | 0 / 0 | Parent | 37 | 46 | 508 |
| `/student/classes/[classId]` | S | 7 / 0 | Own | 2939 | 130 | 719 |
| `/student/classes/[classId]/activity/[assignmentId]` | S | 9 / 0 | Parent | 5 | 1616 | 864 |
| `/student/classes/[classId]/chatbots/[chatbotId]` | S | 6 / 0 | Parent | 348 | 455 | 403 |
| `/student/classes/[classId]/learning-content/[learningContentId]` | S | 9 / 0 | Parent | 6 | 741 | 1472 |
| `/student/classes/[classId]/quizzes/[quizId]` | S | 10 / 0 | Parent | 8 | 613 | 53 |
| `/student/classes/[classId]/settings` | S | 3 / 0 | Own | 6 | 1331 | 479 |
| `/student/classes/[classId]/surveys/[surveyId]` | S | 10 / 0 | Parent | 0 | - | - |
| `/student/invites/[token]` | C | 1 / 0 | Parent | 12 | 1605 | 873 |
| `/student/login` | C | 0 / 0 | Parent | 121 | 44 | 458 |
| `/teacher` | S | 0 / 0 | Own | 20 | 940 | 677 |
| `/teacher/activity-templates` | S | 2 / 0 | Own | 1086 | 469 | 53 |
| `/teacher/activity-templates/[id]` | S | 6 / 0 | Parent | 305 | 480 | 1576 |
| `/teacher/activity-templates/[id]/edit` | S | 3 / 0 | Parent | 46 | 581 | 31 |
| `/teacher/activity-templates/new` | S | 1 / 0 | Parent | 128 | 478 | 39 |
| `/teacher/classes` | C | 0 / 0 | Parent | 3118 | 217 | 1301 |
| `/teacher/classes/[classId]` | S | 8 / 0 | Own | 6918 | 409 | 15 |
| `/teacher/classes/[classId]/activity/[assignmentId]` | S | 6 / 0 | Own | 184 | 868 | 67 |
| `/teacher/classes/[classId]/activity/[assignmentId]/edit` | C | 9 / 1 | Own | 400 | 72 | 48 |
| `/teacher/classes/[classId]/activity/create` | C | 13 / 0 | Own | 200 | 2379 | 1159 |
| `/teacher/classes/[classId]/chatbots/[chatbotId]` | S | 4 / 0 | Parent | 236 | 247 | 1381 |
| `/teacher/classes/[classId]/chatbots/[chatbotId]/edit` | S | 2 / 0 | Parent | 18 | 2501 | 1506 |
| `/teacher/classes/[classId]/chatbots/create` | S | 3 / 0 | Parent | 25 | 593 | 909 |
| `/teacher/classes/[classId]/documents` | C | 8 / 0 | Own | 504 | 1207 | 514 |
| `/teacher/classes/[classId]/learning-content/[learningContentId]` | S | 6 / 0 | Parent | 4 | 338 | 1549 |
| `/teacher/classes/[classId]/learning-content/[learningContentId]/completions` | S | 1 / 0 | Parent | 0 | - | - |
| `/teacher/classes/[classId]/learning-content/[learningContentId]/edit` | C | 2 / 0 | Parent | 4 | 43 | 1395 |
| `/teacher/classes/[classId]/learning-content/create` | C | 2 / 0 | Parent | 10 | 1020 | 1336 |
| `/teacher/classes/[classId]/quizzes/[quizId]` | S | 6 / 0 | Parent | 2 | 1844 | 1192 |
| `/teacher/classes/[classId]/quizzes/[quizId]/edit` | C | 3 / 0 | Parent | 8 | 52 | 993 |
| `/teacher/classes/[classId]/quizzes/[quizId]/submissions` | S | 1 / 0 | Parent | 0 | - | - |
| `/teacher/classes/[classId]/quizzes/create` | C | 2 / 0 | Parent | 164 | 1273 | 715 |
| `/teacher/classes/[classId]/settings` | S | 6 / 1 | Own | 4340 | 358 | 24 |
| `/teacher/classes/[classId]/settings/activity-templates` | S | 4 / 0 | Own | 3086 | 718 | 101 |
| `/teacher/classes/[classId]/settings/activity-templates/[templateId]/edit` | S | 5 / 0 | Parent | 342 | 425 | 1293 |
| `/teacher/classes/[classId]/settings/activity-templates/new` | S | 4 / 0 | Parent | 305 | 656 | 2284 |
| `/teacher/classes/[classId]/surveys/[surveyId]` | S | 8 / 0 | Parent | 0 | - | - |
| `/teacher/classes/[classId]/surveys/[surveyId]/edit` | C | 2 / 0 | Parent | 0 | - | - |
| `/teacher/classes/[classId]/surveys/[surveyId]/responses` | S | 1 / 0 | Parent | 0 | - | - |
| `/teacher/classes/[classId]/surveys/create` | C | 2 / 0 | Parent | 4 | 1282 | 986 |
| `/teacher/classes/archived` | C | 0 / 0 | Parent | 12 | 860 | 2700 |
| `/teacher/invites/[token]` | C | 1 / 0 | Parent | 10 | 517 | 439 |
| `/teacher/login` | C | 0 / 0 | Parent | 2076 | 289 | 450 |
| `/terms` | S | 0 / 0 | - | 1 | 790 | 530 |
| `/try` | C | 0 / 0 | Own | 191 | 1142 | 348 |

#### API handlers

48 of 54 have request samples.

| Route | Mode | Await / all | Loading | Requests | Last ms | Compile ms |
| --- | --- | --- | --- | ---: | ---: | ---: |
| `/api/activity-authoring` | H | 7 / 1 | - | 36 | 2228 | 19472 |
| `/api/activity-events` | H | 7 / 0 | - | 602 | 34 | 249 |
| `/api/activity-templates/authoring` | H | 7 / 0 | - | 17 | 23448 | 18921 |
| `/api/activity-templates/preview-files/[fileId]` | H | 8 / 0 | - | 3 | 17 | 108 |
| `/api/activity-templates/trial` | H | 13 / 2 | - | 101 | 130 | 505 |
| `/api/ai/quota-status` | H | 6 / 1 | - | 242 | 168 | 537 |
| `/api/assignment-documents` | H | 9 / 0 | - | 132 | 210 | 204 |
| `/api/assignments/release-grades` | H | 3 / 0 | - | 0 | - | - |
| `/api/auth/callback` | H | 2 / 0 | - | 9 | 507 | 223 |
| `/api/chatbots/[chatbotId]/conversation` | H | 6 / 0 | - | 88 | 34 | 496 |
| `/api/chatbots/[chatbotId]/images` | H | 29 / 0 | - | 18 | 746 | 1029 |
| `/api/chatbots/[chatbotId]/public` | H | 12 / 0 | - | 162 | 17 | 1090 |
| `/api/chatbots/[chatbotId]/turn` | H | 15 / 0 | - | 48 | 19880 | 460 |
| `/api/chatbots/images/[imageId]` | H | 11 / 0 | - | 11 | 584 | 191 |
| `/api/class-documents` | H | 7 / 0 | - | 227 | 200 | 179 |
| `/api/class-documents/[documentId]` | H | 23 / 1 | - | 156 | 4191 | 868 |
| `/api/class-documents/[documentId]/asset` | H | 13 / 1 | - | 233 | 1850 | 197 |
| `/api/classes/[classId]/quiz-images` | H | 27 / 0 | - | 17 | 122 | 212 |
| `/api/content-completions` | H | 10 / 0 | - | 0 | - | - |
| `/api/evaluate` | H | 0 / 0 | - | 116 | 2428 | 677 |
| `/api/files/[fileId]` | H | 12 / 0 | - | 7 | 3391 | 515 |
| `/api/files/confirm-upload` | H | 4 / 0 | - | 8 | 1054 | 152 |
| `/api/files/request-upload` | H | 8 / 0 | - | 10 | 526 | 179 |
| `/api/files/submission-content` | H | 3 / 0 | - | 9 | 269 | 100 |
| `/api/generate-dynamic-questions` | H | 18 / 1 | - | 3 | 3284 | 736 |
| `/api/internal/class-document-worker` | H | 4 / 0 | - | 0 | - | - |
| `/api/multimodal/action-retry` | H | 10 / 0 | - | 8 | 2356 | 408 |
| `/api/multimodal/attempt-session` | H | 3 / 0 | - | 0 | - | 1343 |
| `/api/multimodal/attempt-start` | H | 13 / 1 | - | 336 | 194 | 491 |
| `/api/multimodal/audio/recording` | H | 4 / 1 | - | 4 | 255 | 196 |
| `/api/multimodal/audio/session-chunk` | H | 6 / 0 | - | 1629 | 10 | 482 |
| `/api/multimodal/audio/utterance` | H | 9 / 0 | - | 1633 | 25 | 128 |
| `/api/multimodal/available-actions` | H | 1 / 0 | - | 101 | 141 | 851 |
| `/api/multimodal/conversation/reset` | H | 3 / 1 | - | 175 | 45 | 86 |
| `/api/multimodal/feedback-audio` | H | 5 / 1 | - | 0 | - | - |
| `/api/multimodal/finish` | H | 0 / 0 | - | 10 | 19003 | 12691 |
| `/api/multimodal/interaction-support` | H | 3 / 0 | - | 430 | 86 | 755 |
| `/api/multimodal/mcq-answer` | H | 3 / 0 | - | 116 | 482 | 425 |
| `/api/multimodal/realtime` | H | 27 / 1 | - | 66 | 117 | 3102 |
| `/api/multimodal/speech-models` | H | 1 / 0 | - | 771 | 325 | 617 |
| `/api/multimodal/supported-locales` | H | 1 / 0 | - | 616 | 99 | 266 |
| `/api/multimodal/transcribe` | H | 8 / 0 | - | 510 | 225 | 4249 |
| `/api/multimodal/transcribe/stream` | H | 6 / 0 | - | 27 | 37 | 5335 |
| `/api/multimodal/tts` | H | 11 / 0 | - | 83 | 35337 | 13444 |
| `/api/multimodal/turn` | H | 48 / 2 | - | 1078 | 128 | 10822 |
| `/api/pipecat/start` | H | 4 / 0 | - | 0 | - | - |
| `/api/quizzes/images/[imageId]` | H | 3 / 0 | - | 17 | 1323 | 290 |
| `/api/student-document-figure` | H | 4 / 0 | - | 18 | 497 | 193 |
| `/api/submissions/discard-draft` | H | 4 / 0 | - | 3 | 105 | 127 |
| `/api/submissions/release` | H | 4 / 0 | - | 4 | 413 | 585 |
| `/api/submissions/review-question` | H | 5 / 0 | - | 166 | 659 | 473 |
| `/api/submissions/save-grades` | H | 5 / 0 | - | 4 | 1378 | 803 |
| `/api/submissions/select-attempt` | H | 7 / 0 | - | 17 | 88 | 372 |
| `/downloads/sample-palindrome` | H | 1 / 0 | - | 2 | 76 | 438 |
