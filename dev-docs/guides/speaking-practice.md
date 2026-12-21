# Speaking Practice

Speaking practice is an activity type where the AI plays a character in a realistic scenario and the learner practices speaking in the target language. It differs from learning and assessment in two fundamental ways: the AI is a **role-play partner**, not a tutor or examiner, and the evaluation focuses on **speaking fluency and coverage**, not correctness of answers.

---

## How it differs from learning / assessment

| | Learning | Assessment | Speaking Practice |
|---|---|---|---|
| AI role | Tutor (explains, guides) | Examiner (probes understanding) | Role-play partner (stays in character) |
| Learner goal | Understand a topic | Demonstrate knowledge | Practice speaking through a scenario |
| Rubric items | Concepts to cover | Assessment criteria | Conversational aspects to act out |
| Evaluation emphasis | Learning progress | Knowledge demonstration | Speaking fluency + scenario coverage |
| Default interaction | Any | Any | Multimodal (voice) |

---

## Teacher configuration

Teachers configure a speaking practice activity with:

- **Scenario** (the `question_prompt` field): describes the role-play situation (e.g. "Order food at a Japanese restaurant"). This is what the AI sets up and plays out.
- **Aspects to cover** (the `rubric` field): the distinct conversational moves the learner must make (e.g. "Ask for the menu", "Ask the price of a dish", "Say thank you"). The AI weaves these into the conversation naturally — it does not read them as a checklist.
- **Conversation guidance** (the `expected_answer` field, optional): hints for the AI about how to steer the dialogue and what good learner responses look like. Not shown to students.

---

## Conversation lifecycle

```
┌─────────────────────────────────────────────────────────────────┐
│                    Speaking practice lifecycle                   │
└─────────────────────────────────────────────────────────────────┘

  ┌──────────────────┐
  │   Intro brief    │  AI explains the scenario and asks if the learner is ready.
  └────────┬─────────┘
           │ learner confirms ready
           ▼
  ┌──────────────────┐
  │   Role-play      │  AI stays in character. Guides learner to cover each aspect
  │  (primary lang)  │  through natural conversation. Keeps turns short.
  └────────┬─────────┘
           │ all aspects covered / end condition met
           ▼
  ┌──────────────────┐
  │   Evaluation     │  Scores each aspect + overall feedback.
  └──────────────────┘
```

The introduction, role-play, suggested replies and feedback use the selected learning language. Existing recordings retain their original audio.

## Multimodal directive

The speaking-practice prompt and speech directives guide the tutor to follow these rules.

1. **Stay in character**: short natural turns, let the student talk, draw out scenario aspects through conversation flow rather than direct questions.
2. **Write in native script**: the `speech` field must use the native script of the language being spoken (e.g. Devanagari for Hindi). Never romanize. English proper nouns may stay in Roman script.

---

## Evaluation

Evaluation uses `SPEAKING_EVALUATION` and `SPEAKING_EVALUATION_SYSTEM_PERSONA`:

- **Generous scoring**: reward partial effort and good-faith attempts; only deduct for clear gaps
- **Actionable feedback**: for each aspect, name what was wrong or missed and give a concrete correction

The evaluator persona sets the frame: "supportive speaking coach, not strict examiner."

---

## Key files

| File | Role |
|---|---|
| `src/lib/activityTypes/speaking_practice.ts` | Full definition: persona, task, evaluation, hooks |
| `src/lib/activityTypes/registry.ts` | Aggregates all activity-type definitions; `getActivityTypeDefinition()` |
| `src/lib/ai/multimodal-directives.ts` | Multimodal directives |
| `src/lib/ai/gateway/turnStream.ts` | Turn schema + streamObject orchestration |
| `dev-docs/guides/adding-activity-types.md` | How to add a new activity type |
