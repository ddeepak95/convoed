# Consolidate activity authoring in Magic Create

## Goal and decisions

Retire the standalone rubric and expected-answer generator. Keep manual editing
and Magic Create for creating or revising questions. Infer rubric criteria and
expected answers from template descriptions, tutor and evaluation prompts,
feedback focus and labels. Keep the existing Magic Create interface.

## Implementation

- Remove the question-card generator, its endpoint, response schemas and active
  AI catalog entry. Preserve usage history and existing stored template data.
- Remove the three authoring guidance fields from template editing, validation,
  viewing and AI edits. Preserve legacy values on round trips. Exclude them
  from model context, including the selected assignment snapshot.
- Show Dynamic question generation only when Require file submission is on.
  Preserve saved instructions when hidden. Use the template default for the
  template UI and the effective assignment setting for assignment generation.
  Keep per-question opt-in. Clear dynamic flags when uploads are turned off
  and reject runtime generation without required uploads.
- Keep assignment and template AI requests on the existing metered gateway.
  No migrations or production data changes. No open decisions.

## Verification

Cover legacy round trips, file gating, template context and field visibility.
Run selected commit checks, activity and template authoring tests and AI
metering validation. Developer checks the create/edit flows, dynamic questions,
manual scoring, Magic Create revisions and template views.
