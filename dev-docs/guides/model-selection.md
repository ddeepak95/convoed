# Model Selection

This document explains how the app's AI catalog works, how models are resolved per request, and how to add a new function key.

---

## Overview

Every LLM-backed product feature is registered in `CATALOG_FUNCTIONS` (`src/lib/ai/catalog/data.ts`). At runtime, the app resolves which model (and whose API key) to use based on a three-level hierarchy: **platform → institution → class**. Child scopes override parent scopes; sub-functions fall back to their parent function's binding.

---

## Key concepts

### `AppFunctionKey`

Defined in `src/lib/ai/catalog/appFunctions.ts`. Each key identifies one AI-backed feature:

```
"text"                   — parent key for all text-generation features
"text.chat_tutoring"     — sub-function of "text"
"text.evaluation"
"text.dynamic_questions"
"text.activity_authoring"
"text.mcq_generation"
"text.transliteration"
"speech_to_text"
"text_to_speech"
```

Dot-notation keys (`text.something`) map to a parent key (`text`) and a sub-key (`something`). The `parseAppFunctionKey` function handles this split automatically.

### `CATALOG_FUNCTIONS`

Lives in `src/lib/ai/catalog/data.ts`. Each entry has:
- `key` — matches the `AppFunctionKey` (or the parent part)
- `label` / `description` — shown in the admin AI settings UI
- `requiredTasks` — e.g. `["text_generation"]`
- `subFunctions` (optional) — child features that share the parent's model unless overridden

### `CATALOG_MODELS`

Each entry in [the catalog](../../src/lib/ai/catalog/data.ts) identifies a provider, model class and supported tasks.

## Resolution chain

The [gateway](../../src/lib/ai/gateway/model.ts) resolves the model for the requested function. With a class ID, it uses the cached class configuration and applies institution and platform defaults. Without a class ID, it resolves the platform binding. See [runtime resolution](../../src/lib/ai/catalog/resolveRuntime.ts).

## Adding a new function key

### 1. Add to `AppFunctionKey`

In `src/lib/ai/catalog/appFunctions.ts`, add the new key to the union:

```typescript
export type AppFunctionKey =
  | ...
  | "text.my_new_feature"   // ← add here
  | ...
```

If it's a sub-function of `text`, the existing `parseAppFunctionKey` dot-split handles it automatically — no other changes needed in that file.

### 2. Register in `CATALOG_FUNCTIONS`

In `src/lib/ai/catalog/data.ts`, add an entry to the appropriate function's `subFunctions` array (or as a top-level entry if it has its own model requirement):

```typescript
// In the "text" entry's subFunctions array:
{
  key: "my_new_feature",
  label: "My New Feature",
  description: "What it does.",
  consumers: ["Where it's used"],
},
```

This makes it visible in the admin AI settings UI and allows per-scope overrides.

### 3. Call through the metered gateway

Follow [Adding a new AI feature](adding-ai-usage.md) to register usage, configure pricing and obtain a metered handle. For text generation, pass the function key and request context to `resolveMeteredModel` from `@/lib/ai/gateway`. Keep raw model construction and provider options inside the gateway.

Run `npm run validate:ai-metering` and test the intended scope, inherited defaults and missing configuration.
