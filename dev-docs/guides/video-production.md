# ConvoEd video tutorials

Viewers should finish the video knowing **when to use the feature, what they can change, how those choices affect the outcome and where to find the result**. Start with the learning goal and demonstrate one complete example.

Use these defaults for future videos unless the brief changes them. The [Activity Templates production plan](../plans/2026-12-21-activity-templates-video.md) records the first worked example.

| Task | Jump to |
| --- | --- |
| Plan the story | [Writing for your audience](#writing-for-your-audience) · [Copyable brief](#reusable-brief-and-script-template) · [Worked example](#activity-templates-example) |
| Prepare and record | [Clean demo setup](#preparing-a-clean-recording) · [Recording and pacing](#screen-recording-and-pacing) |
| Add sound | [Approval and voices](#approval-and-voices) · [Spoken demonstrations](#recording-a-spoken-demonstration) |
| Edit and deliver | [Visual standards](#clueso-visual-standards) · [Timeline workflow](#building-and-revising-the-timeline) · [Review checklist](#final-review-and-delivery) |

## Production sequence

1. **Write the full script first.** Check the actual interface, prepare the example and share the narration alongside the planned screen actions. Incorporate feedback into one complete, current script.
2. **Prepare a clean local demo.** Record the real app with synthetic data. Capture connected sections of the workflow and leave room for the narration.
3. **Ask before adding audio.** Use the saved **Deepak - Confident Indian AI & Tech Expert** voice for narration throughout the series. Include it in the approval request with the script, scope and expected usage. Continue silent editing while waiting.
4. **Edit in Clueso.** Set the pace around the teacher’s decisions. Keep the authentic student conversation, add synchronized captions and use the series visuals.
5. **Review and hand off the editable project.** Share the editor link and any outstanding checks. Export only on request with confirmation of the quoted cost.

### References in Clueso

| Project | What to inspect |
| --- | --- |
| [Creating and Configuring Classes](https://web.clueso.io/guide/d9773df6-7ff2-4c71-bab0-41e129d61b07) | Title card, logo, background, wipe, camera movements and outline highlights |
| [Creating and Configuring Activity Templates](https://web.clueso.io/guide/9dde0a56-c6b2-46cd-a97b-144ef6209ef7) | Teacher-facing explanations, connected recordings, spoken demonstration, return to the configuration and closing |

These are workspace editor links. Treat reference projects as read-only unless the user asks to change them. Create a separate project for a new tutorial. For revisions, confirm the target by title and project ID, preserve accepted sections and work in the requested project. Keep workspace access unchanged.

## Writing for your audience

Choose the viewer’s role before scripting. The examples below address teachers. Adapt the vocabulary, demo account and workflow to the intended audience.

### Tone and vocabulary

- Speak as one teacher explaining a feature to another. Use plain English, short sentences and a calm, conversational pace. Use “you” for the teacher’s choices and “we” for the demonstration.
- Say **ConvoEd**, **AI assistant**, **student** and **teacher**. When describing a referral, distinguish the **human teaching assistant**. Avoid “bot” and “AI tutor” in narration, even where older UI labels use them.
- Start with what the feature does. Stay away from sales pitches, rhetorical hooks, slogans and claims that a feature guarantees a learning outcome.
- Explain the purpose of a feature and the choices available to the viewer. Avoid narrating every selection, repeating visible information, or explaining routine navigation. Let the screen demonstrate the action.
- Keep brief transitions that orient viewers when the perspective changes. Explain a choice when its purpose matters, such as allowing a second attempt so students can use their feedback.
- Use the real button name when it helps someone follow a step. Say “Select Create with AI” or “Describe the interaction you want.” Leave the term “Magic Create” out of spoken narration.
- Give unfamiliar concepts context before introducing their names. For example, explain how a discussion can draw on a student’s code or essay before saying “dynamic question generation.”
- Keep prompts and example form values on screen long enough to read. Summarize the scenario in the narration. Avoid reading the prompt, rubric or every field aloud.
- Allow the subject to determine the runtime. Trim waits, repetition and unnecessary navigation before cutting explanations, examples or student dialogue. There is no fixed duration target.

### Story structure

| Beat | Narration | What the viewer sees |
| --- | --- | --- |
| Purpose | Explain the feature and the learning goals it supports. | A clean starting screen with relevant defaults. |
| Existing example | Explain the main decisions a teacher can make. Spend more time on choices that change the student experience. | Open an example and move through the relevant settings in order. |
| Teacher control | Explicitly say when teachers can create their own version beyond the defaults. | Return to the starting screen and show the creation control. |
| Scenario | Name the subject, the teaching goal and the student’s role. | Enter a concrete prompt or example and show the result. |
| Customization | Explain a meaningful edit and what it should change. | Make the edit visibly. For a voice activity, show the interaction settings. |
| Preview | Use one short invitation. Let the example speak for itself. | Preview before saving when supported. Show the actual student experience. |
| Explanation | Connect what happened to the teacher’s earlier decision. | Highlight the response, then return to the exact instruction or setting that caused it. |
| Save and reuse | Explain where the teacher can find their work. | Save and navigate to the destination. Stop once the intended result is visible. |
| Close | Thank the teacher and relate the feature to their teaching. | Hold on the result, ease back out, then show the logo. |

Adapt the beats to the workflow. A video about finding existing results may need no creation or preview step.

### Reusable brief and script template

Copy this into the video’s working document. Keep production directions separate from the text sent to the voice generator.

```markdown
# [Feature] — video tutorial

Audience and prior knowledge —
Learning goal and key decision —
What the viewer should be able to do afterwards —
Starting screen, demo role, class and fixtures —
Scenario, sample inputs and expected behaviour —
Final screen and stopping point —
Reference project and target project —
Narrator — Deepak - Confident Indian AI & Tech Expert (saved in Clueso)
Audio approval, dialogue to preserve and export status —

| Scene | Spoken narration | Screen action and exact label | Emphasis and hold | Audio source |
| --- | --- | --- | --- | --- |
| Opening | | | | Narrator |
| Demonstration | | | | Narrator |
| Preview | | | | Student and AI assistant |
| Explanation | | | | Narrator |
| Result and thanks | | | | Narrator |

On-screen prompt and sample data —
Illustrative dialogue for rehearsal —
Actual dialogue and any changes to narration —
Review findings and unresolved issues —
```

When the script changes, update all dependent scenes. A change from gravity to aerodynamic drag also changes the question, rubric, sample incorrect answers, expected hint, captions and recap. Check that names and terms remain consistent from the prompt through the final picker.

## Preparing a clean recording

1. Inspect the current implementation and comparable workflow. Confirm the teacher role, enabled options, exact labels, plan-dependent features and navigation. Check [UI conventions](../agents/ui-conventions.md) and the relevant technical guides in this directory. A recording request covers the requested demonstration. For unrelated development work, follow the [testing agreement](../agents/testing.md).
2. Follow the [local setup](../../README.md#run-locally) and [database rules](../agents/database.md). On an initialized checkout, start Docker, run `npx supabase start` and `npm run dev`, and verify both the app and Supabase point to local services before any writes. Use the local demo teacher.
3. Create a fresh, naturally named class for the subject. Check the starting list before filming. Keep unrelated templates, experimental content, real people and previous takes out of the shot. Preserve existing classes and templates. A fresh class avoids archiving someone’s work or resetting the database.
4. Keep example activities private and unpublished. Use synthetic files, student work, names and voices. Local Supabase can still call paid AI providers or upload recordings. Review [AI configuration](../agents/ai-integration.md) and [recording storage](development-setup.md#optional-recording-storage). Set `AUDIO_RECORDING_STORAGE_ENABLED=false` locally when storage is unnecessary. Keep provider keys, logs and signed links private.
5. Sign in before capture. Use an isolated browser context. Hide account details, developer overlays, notifications, bookmarks and OS chrome. Check for sensitive data in dropdowns, URLs, uploads and transcripts. Review frames before uploading footage to Clueso.
6. Keep raw takes, generated audio, session state and temporary scripts outside the repository. Delete temporary authentication state after capture and stop only the processes started for the recording. Preserve the source takes needed for revisions in a private location.

## Screen recording and pacing

- Target a **1920 × 1080, 16:9** canvas. Keep browser size, zoom, theme and layout consistent. Make sure the smallest text remains readable at player size. Capture at native resolution and avoid enlarging a low-resolution screen.
- Use Playwright with Chromium for repeatable local navigation. Set both viewport and recording size explicitly. Use role and label locators, wait for the relevant content and record timestamps for clicks, scrolls, generation, preview turns and saved results. Close the browser context to finalize its video.
- Check whether the workspace supports Clueso Auto-Recording before relying on it. The Activity Templates project used local Playwright capture because the add-on was unavailable. For authentic interactions, use the real app and its actual responses.
- Record longer continuous workflows. Begin a little before the first action and hold after the last. Keep the teacher’s route visible when opening a dialog, moving between settings, saving and returning to the class. Avoid a cut for every sentence or click.
- Do not bake a blue dot, cursor halo or other persistent marker into the recording. Use an editable Clueso pointer or outline later. If an existing pointer covers text, recapture that stretch without it. Preserve unaffected dialogue and timing.
- Change speed **within** a section. Accelerate repetitive typing, long scrolls, loading and generation waits. Return to normal pace at decisions and before a result appears. Extend a still moment when a teacher needs reading time. Keep live speech at its natural speed.
- Use a transition for a genuine change of context. The reference workflow uses short 0.4-second dissolves into and out of the student conversation. Simple continuous movement is sufficient between related controls.
- One proven arrangement is four narrated sections around one recorded conversation, plus the intro and outro. Choose the number of sections to suit the workflow.

### Technical capture notes

The working toolchain was Playwright, FFmpeg and the Clueso connector. These are production tools outside the app. No production database access or application source changes are needed.

- Keep a timing sheet with source start/end, intended playback duration, narration cue and target UI element for each action. Preserve separate clocks for the raw take, edited source, Clueso clip and project timeline.
- For an FFmpeg speed change, scale presentation timestamps by `target duration / source duration`. For example, `setpts=0.25*(PTS-STARTPTS)` plays a silent section at four times normal speed. For several changes, use a continuous piecewise timestamp map or join adjacent sections at matching boundaries. Keep intentional holds away from spinners and half-open dialogs.
- The example used 25 fps source video, H.264 MP4 with `yuv420p` and a 48 kHz AAC track for captured dialogue. Keep the source frame rate consistent through editing. Check actual encoded lengths before defining import cuts. The normal delivery target is 1080p at 30 fps if an export is requested.
- Preview the assembled footage before upload. Watch every join for missing clicks, a jump in scroll position, stale content, black frames, clipped text and accidental pauses.

## Audio production

### Approval and voices

Use the same narrator as the Activity Templates tutorial for every new walkthrough and revision. Look up **Deepak - Confident Indian AI & Tech Expert** in Clueso’s saved voices and apply its voice ID only to narrator clips. Check the selection after importing footage, since new clips can inherit a different voice. Keep the student and ConvoEd AI assistant voices distinct. Ask the user to choose a voice only if the saved voice is unavailable or they request a change.

**Ask the user before generating or adding audio.** Present the revised script, exact voice, sections to change, dialogue to preserve and estimated usage. Wait for a clear answer. Reuse explicit approval for that scope. If a change would introduce another voice, new audio or additional paid work beyond the approval, ask about that change first. Keep the visual edit moving while waiting.

> May I generate the revised English narration with the saved Deepak voice for the walkthrough sections? I’ll preserve the student conversation, leave music off and keep the project unexported. [Include the current usage estimate and any uncertainty.]

| Track | Default | Direction |
| --- | --- | --- |
| Narration | **Deepak - Confident Indian AI & Tech Expert**, saved English voice in Clueso | Match the exact saved voice and verify it on every narrated clip. If unavailable, let the user choose a substitute. |
| Student | A distinct synthetic voice for the demo | Use short, plausible responses. Include mistakes when they demonstrate a teaching decision. |
| AI assistant | Actual ConvoEd speech | Preserve the response the student heard, including the timing of each turn. |
| Music | Off | Keep dialogue clear and the closing natural. |

Read current workspace usage and capabilities. Distinguish the duration of new speech from the allowance Clueso will charge. The example workspace counted each project’s longest generated clip during the billing cycle. Check the current tool response before estimating. Export minutes, narration allowance and app provider usage are separate.

### Recording a spoken demonstration

1. Rehearse the student’s lines and likely responses. Label drafted assistant dialogue as illustrative. Never present a written exchange as a recording of the app.
2. Configure the intended input mode and assistant playback. For the example, use voice input and automatic speech. Run a short test to confirm that speech is transcribed, the assistant plays aloud and the recording contains both sides.
3. Plan a separate audio path. Playwright’s browser video alone did not capture the conversation. In the isolated test browser, the Activity Templates workflow fed locally synthesized student WAVs into a browser media stream, one utterance per microphone turn. It captured the actual Web Audio playback buffers used by ConvoEd. If the app playback implementation changes, inspect it and retest the capture path.
4. For each turn, log the recording start, student input timestamp, assistant playback start and sample rate. Use scheduled playback time to align the audio with the screen. Keep the original samples and align them to the video clock. Wait for the assistant to finish before starting the next student turn.
5. Resample to a common rate, balance levels, leave headroom and align the waveforms with the interface. Check for echo, double playback, silence, clipping, overlapping voices, drift and cut-off endings. A short pause should separate speakers.
6. Pause narration throughout the exchange. Import the conversation with original audio enabled. Exclude that clip from voice generation, speed changes and project-wide voice replacement. Verify the audio after import. If a transcript is missing, check the actual audio and add manually timed captions as needed.
7. Write the recap from the recorded result. If the assistant gave a hint, call it a hint. If essential behaviour is missing, correct the demo configuration and retake it. Report any capture limitation before substituting a different kind of demonstration.

## Clueso visual standards

Use the reference projects to match the series. The measurements below use the **1920 × 1080** canvas. Coordinates are top-left positions in pixels. Scale proportionally if the working canvas changes.

| Element | Series setting |
| --- | --- |
| Intro | Exactly **3.00 seconds**. Use the reference’s light textured background and centered two-line feature title. No narration. |
| Opening and closing titles | Use **Rubik Medium (500)** for all editable title text on both cards. Keep the supplied logo artwork and existing caption fonts unchanged. |
| Opening title layout | Use 108 px, line height 1.1 and colour `#383838`. Center within a 1680 px wide box at x 120, y 277. Adjust the line break for the title and verify it fits. |
| Intro logo | Original ConvoEd logo, 440 × 90 at x 740, y 914. Preserve its proportions. |
| Intro transition | Reference diagonal `rainbowWipe`, one second, `topLeft` direction, `#2F6BFF`. Check the transition in motion. |
| Outro | Exactly **3.00 seconds**. Same background and logo, centered at x 740, y 495. No voiceover. |
| Camera | Native Clueso zoom, typically **1.6×**, with about 0.4–0.5 seconds to enter and exit. Adjust if the target would be cropped. |
| Focus outline | Native rectangle, transparent fill, `#D43F8C` stroke, 3 px, about 0.3 seconds to fade in and out. |
| Captions | Start with white 36 px text, weight 600, over `#0E1D3C` at 94% opacity. Place near 94% of canvas height. Move above the content for sections where the lower position obscures the UI. |

Use the supplied logo and reference assets. Confirm both the **clip duration and the element end times** are exactly three seconds on each title card. A rounded timeline label can hide a small discrepancy.

### Directing attention

- Establish the screen before zooming. Bring the relevant control into view just before the narrator names it. Hold while the teacher reads, then ease out or pan to the next related setting.
- Prefer one focus at a time. A thin outline can surround a question, field, response or button without obscuring its contents. Include the checkbox or switch and its label. Use a pointer only when a click would otherwise be ambiguous.
- Zoom to the prompt, meaningful edits, student feedback, configuration rule and final saved result. Avoid constant camera movement, overlapping zooms and repeated zoom resets between adjacent fields.
- On the recap, show what the student said, highlight the assistant's response, then return to the setting that guided the response as the narrator connects it to the outcome. Hold the highlighted instruction for about **3–4 seconds**.
- End on the real destination screen. Highlight the saved item, thank the teacher, gradually zoom out and let the logo follow. Keep the final sentence clear of the transition.

### Building and revising the timeline

1. **Inspect first.** Record the target project ID, clip titles, stable clip IDs, original audio sources, timings, subtitles and effects. Identify the clips to preserve. Keep a record of the accepted version before replacing shots.
2. **Import clean footage.** Check the current upload duration limit. Use the connector’s upload URL or attachment flow. For a combined file, provide source start and end seconds for each long section. Wait for the media job to complete and verify the new clip IDs before retrying an upload.
3. **Arrange the sections.** Use stable IDs when moving clips. Stage replacements, hide superseded sections while comparing, and verify the active sequence. Remove only superseded material within the authorized revision. Do not delete unrelated projects or reference assets.
4. **Synchronize narration after approval.** Set the voice only on the narrated clips. Save the text and place sync points on words that coincide with actions. Examples include “guidance”, “select”, “specified” and “find”. Check the intended occurrence when a word repeats. For a cut from a combined source, add its source in-point to the local recording time. Generate speech, wait for completion and inspect actual word times.
5. **Apply or recheck effects after speech generation.** Retiming can move or remove effects. Compare each recording sync point with the new clip time. Map intermediate moments between neighbouring points. Align the highlight to the phrase and the completed UI action. Recheck the start, middle and end of every long section.
6. **Match coordinates to the recording.** Account for inset, crop, scaling and padding. In an uncropped recording, `canvas x = left inset + source x × displayed width / source width`. Apply the same calculation vertically and scale box dimensions. For native zooms, supply the recording dimensions when supported. Render a frame at full zoom before trusting the geometry.
7. **Check captions after the final voice pass.** Correct terminology, spelling, punctuation and timing. Keep spoken captions synchronized with the voice they represent. Avoid duplicate automatic and manual captions. Inspect frames where captions and outlined content come close.
8. **Verify job results.** An accepted job may still be processing. Wait for the existing job, inspect partial writes after a failure and identify existing effects by name or ID before retrying. Check for duplicate rectangles and lost zooms. Use separate operation keys for deliberate revisions when the connector supports them.

For connector automation, inspect the available tool signatures in the current session. The following operations were useful in the reference workflow.

| Task | Clueso operations |
| --- | --- |
| Inspect structure, saved voice and allowance | `get_project`, `get_clip`, `find` with saved voices, `get_usage` |
| Import a recording | `upload_file`, `add_clips` with video cuts, `get_media_job` |
| Coordinate narration | `set_voice` scoped to clip IDs, `voiceover_batch` to set text, `add_sync_point`, then generate speech and wait |
| Edit and verify | `P.rec.zoom`, `P.add` or `P.patch`, `P.captions`, `P.check`, rendered `get_clip` frames |
| Follow long operations | `get_script_job` for scripts. Keep the job ID until completion. |
| Estimate delivery cost | `export_project` with `quote_only` set to true. No export starts during a quote. |

## Activity Templates example

This is a teaching example. Reuse the reasoning and adapt the subject, roles and settings for the next feature.

1. **Introduce the learning goals.** Show a clean template list. Compare guided understanding, assessment without hints, speaking practice and explaining code. Open Learning.
2. **Explain the high-level choices.** General settings determine how students interact with the AI assistant and whether their submission grounds the conversation. The conversation instructions govern how the assistant starts, guides and ends the discussion.
3. **Spend time on multimodal actions.** Show Multiple choice questions and its Guidance field. A teacher might request a checkpoint after a student explains a concept, a hint and another attempt after a mistake, or progression after a correct answer. Show when the assistant can display a diagram or worked example. Distinguish these actions from the choice of voice or text input.
4. **Explain evaluation and dynamic questions.** Show feedback and scoring. Open Code Review to show dynamic question generation, which appears for templates that require a file. A teacher can ask why a student chose a particular approach in their code or how they would justify an argument in their essay. The instructions define the kind of question generated from each submission. Skip Field labels.
5. **Emphasize teacher control.** “You’re not limited to the templates that come with ConvoEd. You can create your own activity templates based on your teaching requirements and learning goals.”
6. **Introduce a scenario.** “Let’s say you’re teaching an aerodynamics class and you want to create a fun and engaging activity for your students. You decide to design a simulation where the student takes on the role of a rocket pilot and the AI assistant acts as Mission Control.”
7. **Show the prompt without reading it aloud.** Use [Create with AI](magic-create-with-ai.md), show the generated settings and make a real edit. Clarify the rule for two wrong attempts on the same question. Open the multimodal settings and demonstrate text, voice, both, automatic speech, tap-to-hear and text-only replies. Select voice input and automatic speech for this demonstration.

   > Create an activity template called Mission Control where the student role-plays as a rocket pilot and the AI assistant acts as Mission Control. Use space travel metaphors to ask questions and check the student’s understanding. Never give the answer. Ask guiding questions so the student can reach the answer independently. After a second incorrect answer to the same question, end the activity and ask the student to reach out to a human teaching assistant for additional help.

8. **Preview the draft.** Say only “Let’s preview an activity using the template we’ve just created.” Briefly show the sample details and start. Use a re-entry question about the force opposing motion through the atmosphere. The rubric should recognize aerodynamic drag and an explanation of air resistance. Keep these setup details out of the voiceover.
9. **Let the conversation play.** In the recorded exchange, the student suggested gravity, received a hint about air particles, then suggested magnetic force. The assistant referred the pilot to a human teaching assistant. Preserve the actual exchange and its captions.
10. **Connect the result to the rule.** Highlight the hint and referral. As the narrator says “as we had specified in our template”, return to the Conversation end condition and highlight the matching instruction. Let the teacher read it.
11. **Save and locate the template.** Save, open Create Activity, choose Create manually and open the template picker. Highlight Mission Control. There is no need to generate or save another activity.
12. **Close over the picker.** “Thank you for taking the time to explore activity templates in ConvoEd. We hope you have fun creating engaging activities for your students, and that ConvoEd serves as a helpful teaching assistant as you lead these conversations.”

## Final review and delivery

- [ ] The opening explains the learning goal. The main example, student experience and final destination agree with the current app.
- [ ] The approved narration uses the correct voice and terminology. The recap matches what actually happened. No stage directions or prompt text are spoken inadvertently.
- [ ] The screen is free of identifying details, credentials, unrelated data, developer UI and obstructive pointers.
- [ ] Actions remain easy to follow at normal playback speed. No clipped prompts, missed clicks, frozen loading screens or confusing jumps.
- [ ] Verify Rubik Medium on editable opening and closing titles in Clueso, including copied titles. A logo-only outro needs no text layer. Check that the caption font is unchanged.
- [ ] The intro and outro each last exactly three seconds. The final spoken line finishes before the logo. There is no unintended music.
- [ ] Inspect the active timeline, clip order, voice IDs, original audio, word times, transitions and hidden takes. Measure the runtime from active clips.
- [ ] Render representative frames at maximum zoom, during each important highlight and near caption changes. Check the first and last seconds of the spoken preview and the return to the teacher’s setting.
- [ ] Review playback with sound for pronunciation, natural pauses, speaker changes, audio drift and abrupt cuts. If only frame and metadata checks were possible, report that limitation.
- [ ] Share the editable Clueso link, duration, script location, changes, checks and any limitations. Keep the project unexported for review by default.
- [ ] If the user requests an MP4, get a fresh quote, report the cost and balance, and wait for the required confirmation. Verify the completed file’s resolution, audio and captions. Export, public sharing and publishing are separate decisions.
