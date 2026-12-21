# Start activities and templates with Magic Create

## Goal and decisions

Open the shared authoring dialog once for new activities and new activity
templates at every scope. Show a prompt, Create with AI and Create manually.
Leave edits and viewers unchanged. Keep generation and saving separate.

## Approach

- Use the existing form, authoring endpoints and history. Allow manual entry
  while template data loads. Dismissal returns to the form.
- Keep errors and clarifying questions in the dialog. After the first applied
  generation, keep the completion message visible until dismissed. Only OK
  shrinks it into the measured footer button. Reverse the same motion when
  clicking Magic Create or Magic Edit. Skip movement for reduced motion.
- Reopen the existing conversation for follow-up edits. Preserve the current
  edit flow and save behavior. No migrations or API changes.

## Verification

Test initial entry, dismissal, clarification, completion and revisions. Run
both authoring suites and the targeted commit checks. Developer review covers
responsive positioning, keyboard focus and reduced motion on both forms.
