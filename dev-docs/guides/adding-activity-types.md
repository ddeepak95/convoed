# Adding a new activity type

This guide explains how to add a new **activity type** — the pedagogical shape of
an assignment (a learning activity, an assessment, a speaking-practice scenario,
…). An activity type drives the default AI prompts, the evaluation prompt, the
Question Card UI labels, and the config that is preselected when a teacher picks
it. `speaking_practice` is the reference implementation; every step below points
at real code you can copy.

> Related: actions are a separate extensible system — see
> [`adding-multimodal-actions.md`](./adding-multimodal-actions.md).

---

## Mental model

The **activity-type registry**
(`src/lib/activityTypes/registry.ts`) is the single source of truth. It is
**pure / client-safe** (no server-only imports), so the same module is read by:

| Consumer | What it reads |
|---|---|
| `src/lib/promptTemplates.ts` | `systemPrompt`, `conversationStart`, `evaluationPrompt` → default bot prompt + evaluation prompt |
| `AssignmentForm.tsx` | `label` (dropdown), `defaults` (preselection on change) |
| `QuestionCard.tsx` (editor) | `labels` (Question → Scenario, Rubric → …) |
| `Shared/QuestionView.tsx` (read-only preview) | `labels` — same relabeling in the assignment-detail / content-tab preview |
| `api/activity-authoring/route.ts` | Teacher-facing Magic Create uses template prompts, labels and feedback criteria |
| `multimodal-directives.ts` (server) | `buildMultimodalDirectives` |

Once you add a registry entry, the dropdown, labels, prompts, and directives all
pick it up — there is nothing else hardcoded per type.

---

## Step-by-step

We'll use the shipped `speaking_practice` type as the example.

### 1. Kind — `src/lib/activityTypes/types.ts`

Add the literal to the union:

```ts
export type ActivityTypeKind = "learning" | "assessment" | "speaking_practice";
```

`ActivityType` in `promptTemplates.ts` re-exports this, so existing call sites are
unaffected. The persisted column type also widens —
`Assignment.activity_type` in `src/types/assignment.ts`.

### 2. Type definition file — `src/lib/activityTypes/<kind>.ts`

Create a new file for the activity type (e.g. `speaking_practice.ts`).
Define your prompt constants and export a single `ActivityTypeDefinition`.
Required fields: `label`, `systemPrompt`, `conversationStart`,
`evaluationPrompt`, `evaluationSystemPersona`, `labels`.
Prompt strings use the same `{{variable}}` / `{{#if variable}}…{{/if}}`
interpolation as the other types (see `promptInterpolation.ts`).

Then import and register it in `src/lib/activityTypes/registry.ts`:

```ts
import { SPEAKING_PRACTICE_DEFINITION } from "./speaking_practice";

export const ACTIVITY_TYPE_REGISTRY = {
  // …existing types…
  speaking_practice: SPEAKING_PRACTICE_DEFINITION,
};
```

```ts
speaking_practice: {
  kind: "speaking_practice",
  label: "Speaking Practice",                 // dropdown label
  systemPrompt: SPEAKING_SYSTEM_PROMPT,       // {{language}}, {{title}}, {{#if instructions}}…, reinterprets {{rubric}} as "aspects to cover"
  conversationStart: { first_question: "…", subsequent_questions: "…" },
  evaluationPrompt: SPEAKING_EVALUATION,
  evaluationSystemPersona: SPEAKING_EVALUATION_SYSTEM_PERSONA, // LLM system message persona (plain text)
  labels: {                                   // UI overrides; omit a key to keep the default
    question: "Scenario",
    rubric: "Aspects to cover",
    expectedAnswer: "Conversation guidance & expected responses",
    // questionPlaceholder, rubricItemPlaceholder, rubricItemNoun,
    // expectedAnswerPlaceholder, expectedAnswerHelp, questionNoun …
  },
  defaults: {                                 // preselected when the teacher picks this type
    interactionType: "multimodal",            // applied only if the class allows it
    multimodal: { availableActions: [] },
  },
},
```

**`labels`** merge over `DEFAULT_ACTIVITY_TYPE_LABELS` via
`getActivityTypeLabels(kind)`. Leave `labels: {}` to keep all defaults
(learning/assessment do this).

**`defaults`** are applied in `AssignmentForm`'s `handleActivityTypeChange`:
`interactionType` switches the Interaction Type dropdown (only when the class's
allowed modes include it); `multimodal` merges into
`bot_prompt_config.multimodal_actions` (enabled
actions), which the existing teacher editors render immediately.

> The Supporting Content textbox has been removed from the editor; don't
> reference it in new types.

### 3. Server directives

Use `endConditionInstruction` and `actionGuidance` for activity-specific instructions. Keep the tutor persona in the system prompt.

`activityType` reaches the server because the client
(`MultimodalInputArea.tsx`) sends it in the `/api/multimodal/turn` body and the
route threads it through `resolveMultimodalTurnCall`.

### 4. Optional dynamic question instructions

Use `generation.dynamicGenerationGuidance` for instructions about generating
questions from learner uploads. The template editor and viewer show this field
when **Require file submission** is enabled. The assignment must require uploads
and have dynamic question or rubric generation enabled on at least one question.
[Magic Create](magic-create-with-ai.md) derives rubrics and expected answers
from the template's existing prompts, feedback criteria and labels.

---

## What you don't touch

The dropdown (`listActivityTypes()`), the Question Card + preview labels
(`getActivityTypeLabels()`), the default prompt/eval builders
(`buildDefaultSystemPrompt` / `buildDefaultEvaluationPrompt` /
`buildDefaultConversationStart`), and the multimodal directive composition all
read the registry — no per-type wiring needed.

---

## Checklist

- [ ] `activityTypes/types.ts` — add the kind to `ActivityTypeKind`
- [ ] `activityTypes/<kind>.ts` — create the file with prompt constants + exported `<KIND>_DEFINITION` (`ActivityTypeDefinition` with prompts, labels, defaults, optional `generation` / directives)
- [ ] `activityTypes/registry.ts` — import `<KIND>_DEFINITION` and add it to `ACTIVITY_TYPE_REGISTRY`
- [ ] `types/assignment.ts` — widen `activity_type` (persisted text column; no migration). Also widen any other narrow `"learning" | "assessment"` literals (search the codebase).
- [ ] _(if it should show a friendly name)_ `AssignmentDetailClient.tsx` Pill display label
- [ ] `npx tsc --noEmit` + `npx eslint` clean

---

## Verify

1. **Teacher form**: the new type appears in the Activity Type dropdown; picking
   it applies its `defaults` (interaction type and actions) and the
   Question Cards show its `labels`. Switching back to another type reverts both.
2. **Preview**: the assignment-detail / content-tab question preview
   (`QuestionView`) shows the same relabeling.
3. **Runtime** (multimodal): the assembled system prompt contains the type's
   `systemPrompt` + `buildMultimodalDirectives`.
4. **Evaluation**: scoring uses the type's `evaluationPrompt` and writes feedback in `{{language}}`.
5. **Persistence**: create → reload edit; `activity_type` round-trips; legacy
   rows still default to `learning`.
