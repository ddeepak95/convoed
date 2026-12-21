# Magic Create defaults for activity templates

Make learner conversations concise and leave optional multimodal actions off by default across template scopes.

- Start generation without inherited actions. Accept a validated list of implemented actions only when requested or essential. Preserve selections during unrelated revisions.
- Ask the model to include brief, conversational replies and greetings in the generated tutor instructions. Allow more detail when needed.
- Keep manual creation, saved templates, mandatory runtime actions, grading and author-facing messages unchanged. Reuse the existing editor and storage format.

Verify default and explicit action selection, invalid actions, unrelated edits and brevity instructions with template authoring tests. Run `npm run check:commit -- template-authoring ai`. The developer handles interactive review.
