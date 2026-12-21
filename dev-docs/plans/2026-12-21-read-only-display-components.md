# Reusable read-only display components and template viewer

Implemented on 2026-12-21 following the [class template navigation work](2026-12-21-class-activity-templates.md).
The selected commit checks passed, including seven display tests and four authoring tests.
The developer acceptance checks below remain open.

## Goal

Teachers and administrators should be able to read, select and copy template
settings without encountering fields that look editable. Opening a card should
show the top of the template without selecting text, highlighting a field or
scrolling to an action. Use this change to establish reusable display components
for other settings and detail screens.

## Current behavior and boundaries

- Class and institution cards open `TemplateViewDialog`. It renders
  `TemplateReadOnly`, which also serves the standalone shared preview.
  Personal library details use `TemplateDetail` with owner and clone actions.
- Both wrappers currently mount `TemplateEditor` in read-only mode. The dialog
  uses default autofocus, which can land on a field or Share link. The editor
  renders form widgets, including a gear that opens another settings dialog.
- Replace the configuration body in all three views. Keep editor workflows,
  assignment forms, library cards, access checks, URLs, queries, saved definitions
  and trial APIs unchanged. Other screens can adopt these components later.
  No database migration, new dependency or global dialog behavior change.

## Shared display components

Add named exports to `src/components/ui/display.tsx`. Use semantic HTML,
the existing `cn` helper, theme tokens and typography. Keep the components
stateless and independent of template types, fetching, forms and permissions.
Support an optional `className` on each root. Do not accept change callbacks.

| Component | Inputs | Rendering contract |
| --- | --- | --- |
| DisplayField | label, children, optional tooltip | A label and value in a one-pair description list. Use the shared InfoTooltip beside the term when supplied. Allow any of the other display components inside the value. |
| DisplayText | value as string, number or nullish, optional emptyText | Plain selectable text. Preserve line breaks and wrap long words. Use “Not set” for blank or missing values. Keep zero visible. |
| DisplayBoolean | value as boolean or nullish, optional trueLabel and falseLabel | A non-focusable status pill with explicit Enabled or Disabled text by default. Allow Yes and No for questions. Missing values show “Not set”. |
| DisplayList | items as an array of strings, optional emptyText | A semantic wrapping list of short values in supplied order. Show “None” when empty. Use domain-specific markup for structured records. |
| DisplayBlock | value as string or nullish, optional emptyText | A full-width text block with subtle muted background, padding and preserved whitespace. Reuse DisplayText for the value and fallback. |

- Render stored strings as escaped text. Preserve prompt variables, paragraphs,
  indentation and punctuation. Use scrollable monospace blocks for prompts,
  with keyboard focus only on overflow. Keep other values fully visible.
- Use readable foreground contrast in both themes. Reserve muted text for labels
  and empty states. Use spacing and section headings for grouping. Avoid input
  borders, switch tracks, hover effects and tab stops on static values.
- Use distinct item backgrounds inside each section. Show short labels and
  values on one row, wrapping as needed. Group multimodal settings directly
  under interaction type. Keep long text full width.

## Viewer composition and data flow

1. Create `TemplateViewer` alongside the teacher template components. Accept the
   existing ActivityTemplateRow, optional classDbId and wrapper-provided header.
   Both wrappers retain their route-specific actions and pass the same row to
   the viewer. Key the viewer by template ID to reset local preview state.
2. Use `toEditorDefinition(template.definition)` for existing fallback values
   and legacy templates. Never round-trip through the save adapter. Pass the
   original definition to the trial. Keep labels, action names and formatting
   consistent by extracting the editor's generation and field-label metadata
   into a shared template module. Reuse existing interaction and speech mode
   labels and the implemented action registry. Keep edit handlers in the editor.
3. Render the sections below in the existing order. Use display components for
   values and small template-specific sections for structured content. Do not
   mount editor inputs, authoring hooks, validation, save controls or the
   interaction settings dialog in this viewer.
4. Switch both wrappers in the same change. Remove unused mock conversions and
   viewer-specific imports. Leave unrelated editor cleanup for separate work.

| Section | What viewers see |
| --- | --- |
| Header and details | One title, description, visibility, owner or scope and available origin credit. Preserve the personal library owner label and clone explanation. Remove both versions of the generic read-only introduction. Avoid duplicating metadata already in the header. |
| General settings | Interaction type, file submission requirement and star rating display. Show multimodal details inline when the selected interaction is multimodal. |
| Conversation | Show status for every action and language support. Show guidance and directives only when enabled, preserving hidden values. Use “Uses system default.” for an empty enabled language directive. Include the system prompt, greetings and end condition. |
| Evaluation and feedback | Ordered feedback focus titles with descriptions, evaluator persona and evaluation prompt. Show a clear empty state when no criteria exist. |
| Dynamic question generation | Show instructions for learner uploads only when file submission is required. See the [Magic Create update](2026-12-21-magic-create-consolidation.md). |
| Field labels | Primary labels as plain values. Retain the initially collapsed advanced-label accordion. Show resolved values without triggering editor auto-derivation or mutations. |

### Multimodal details

Use one pure helper for effective modes shared with InteractionSettingDialog.
Preserve the existing dialog behavior for editable forms. The viewer shows
the realtime status, learner input methods and tutor speech mode directly.

| Configuration | Learner input | Tutor speech |
| --- | --- | --- |
| Realtime off | Saved modes with adapter defaults | Saved speech mode with adapter default |
| Realtime on, text enabled or omitted | Text and Voice | Automatic |
| Realtime on, text disabled | Voice | Automatic |

Display saved template defaults independently of the viewer's device or live
provider availability. Keep conversation actions and language support visible
where the current editor exposes them. Do not add controls for internal fields.

## Focus and intentional interactions

- Use the visible title as the dialog's accessible title via DialogTitle with
  asChild and a heading ref. Remove the duplicate hidden title. Use a normal
  page heading outside the dialog. In onOpenAutoFocus, prevent default only
  when the heading is available, then focus it with preventScroll and
  tabIndex={-1}. Suppress the programmatic heading outline locally. Keep normal
  focus indicators on all actionable elements. Do not change page autofocus.
- Preserve Escape, close, focus trapping and keyboard navigation. Capture the
  opening card button before opening the controlled dialog and restore focus
  on close if still mounted. Use the existing preview trigger pattern. Closing
  a nested trial returns focus to Preview Activity within the viewer.
- Keep public Share link and its feedback, personal Back, Edit or Clone actions,
  tooltips, advanced-label disclosure and the sticky Preview Activity action.
  Leave these actions subject to existing visibility and ownership checks.
- Reuse TemplateTrial in read-only mode with the saved template ID, original
  definition and class context. Initialize local example state from the saved
  preview example or initialTrialExample. Changes inside the trial stay local.
  Preserve document requirements and trial error handling. Opening the viewer
  alone must never start a trial or send an authoring request.

## Implementation and verification

1. Add display primitives and focused rendering tests. Document component
   selection, empty values and examples in the [UI guide](../agents/ui-conventions.md).
2. Extract shared field metadata and effective multimodal mode resolution.
   Add tests for legacy defaults, non-realtime combinations and both realtime
   text states. Confirm editor field order and saved values remain unchanged.
3. Build the viewer, migrate both wrappers and wire dialog focus. Add regression
   coverage using the existing Node and tsx test runner. Use server-rendered
   markup for static components and a representative configuration body.
   Check false, zero, blank values, escaping, long prompts, feedback ordering,
   disabled actions and absence of form controls in the static settings body.
4. Run the focused tests during development. Before committing run
   `npm run check:commit` and explicitly include the new display tests and
   template-authoring suite if path selection misses either. Record results
   and gaps in the [development log](../agents/development-log.md). Follow
   the [testing guide](../agents/testing.md) for merge checks.

### Developer acceptance checks

- Open a public and a private card by mouse and keyboard. The viewer starts
  at the title without highlighted controls. Tab reaches only useful actions.
  Close and reopen a different card to check focus, scroll and example reset.
- Compare a multimodal template and another interaction type with their
  respective editors. Verify the inline summary, all prompts, feedback,
  labels and empty states. Copy multiline text and confirm formatting.
- Check class and institution dialogs, shared preview and owned or cloned
  personal details. Verify share, edit, clone, trial and return navigation.
  Confirm no configuration can be changed from the viewer.
- Check mobile widths, long unbroken variables, light and dark themes,
  advanced-label expansion and bottom content visibility above the sticky action.
- Confirm editable templates and assignment multimodal settings still work.

## Decisions and rollout

Ship the primitives and viewer together on the existing feature branch.
No feature flag or data conversion is needed. Reverting the viewer integration
restores the existing editor-based view without touching stored templates.
The implementation assumes the preview activity remains an explicit interactive
workflow and the template configuration itself stays static. No open decisions
block this scope.
