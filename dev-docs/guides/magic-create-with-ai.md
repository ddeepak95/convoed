# Magic Create with AI

Teachers describe an activity on Create Activity and refine the generated form through conversation. A request such as “Six fifth-grade fraction questions worth twelve points” should select a class template, generate instructions and six questions with expected answers, and distribute twelve points across their rubrics.

## Authoring flow

New activities and activity templates open Magic Create automatically. Enter a
description and choose **Create with AI**, or choose **Create manually** to go
straight to the form. Only the initial automatic opening offers **Create manually**.
Closing the dialog during generation discards the reply.
Clarifying questions stay in the conversation. After the first successful
generation, **Completed** stays open until dismissed. **OK** animates the dialog
into the footer's **Magic Edit with AI** button unless reduced motion is enabled.
Clicking Magic Create or Magic Edit expands the dialog from that button.
Existing editors open directly on the form.

When Magic Create proposes enabling public access, the teacher must confirm
that change. Cancelling keeps access private and retains the other edits.

For new activity templates, Magic Create leaves optional multimodal actions off
unless the author requests one or the activity requires it. For example, an
interactive multiple-choice quiz can enable just the MCQ action. Magic Edit
preserves selections during unrelated revisions. Manual creation keeps its
starter settings.

Generated tutor prompts call for brief greetings and replies, usually one to
three short sentences focused on one idea or question. The tutor can expand
when the learner asks or the activity requires more detail.

Generate and revise in memory. Use the current editor contents on every turn. Preserve stable question IDs, manual changes, class defaults and unchanged settings. Ask for clarification when the request cannot be fulfilled. The teacher controls Save Draft, Preview and Publish. Save chat history privately with the activity on explicit saves. Resume on the draft edit page. Gallery images, camera captures and PDFs are future authoring inputs.

Teachers can ask Magic Create to revise just the rubric or expected answer for a
specific question, or edit either manually. The model uses template descriptions,
tutor and evaluation prompts, feedback criteria and field labels. Legacy generation
instructions are retained for compatibility and excluded from model context.

Multimodal templates default to grading unless `defaults.multimodal.feedbackEnabled` is false. Magic Create preserves inactive grading fields during template edits. Selecting a different template manually or through Magic Create applies its feedback default. The activity saves its own choice in `conversation_feedback_enabled`, so later template edits leave existing activities unchanged. Template previews use the same default in `start_template_student_preview`.

The Content tab lets teachers use students' uploaded files in the conversation or activity. Enabling this option requires a student upload before the first question and makes dynamic questions and rubrics available. Turning uploads off clears both
flags. Saved template instructions remain available when uploads are enabled again.

When the class locks its primary language, the activity editor hides language controls and ignores Magic Create language changes. Saving a new or existing activity, including a draft or preview, applies the locked class language. Untouched activities retain their saved language.

## Implementation

Use a class-authorized metered catalog function for structured generation. Resolve the class template palette on the server. Apply validated changes through the existing form, template defaults and save paths. Persist author-specific turns transactionally with the assignment write, deduplicated by turn ID. Use an SWR hook for teacher history.

## Local verification

Apply the pending migration with the local Supabase CLI. Exercise history creation, repeated saves, privacy and rollback in a local database transaction. Verify generation and revision, class restrictions, stable question IDs, rubric totals, preservation of manual edits and normal draft/preview/publish behavior before remote rollout.
