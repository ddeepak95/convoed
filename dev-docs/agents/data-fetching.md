# Supabase reads and writes

Use this guide for client data access and loading behavior.

## Reads

1. Add or extend a [query function](../../src/lib/queries/).
2. Wrap it in an [SWR hook](../../src/hooks/swr/). Include relevant IDs and filters in the key and use a null key until required inputs are available.
3. Consume the hook in the client page or component. Derive state from its data, using `useMemo` for expensive transformations.

Never import read functions directly into client pages or components. Server components, route handlers and server-only helpers can call query functions directly. For genuinely imperative event handlers, use [tracked wrappers](../../src/lib/swr/imperativeReads.ts).

The [SWR middleware](../../src/lib/swr/middleware.ts), tracked reads and [tracked navigation](ui-conventions.md) drive the [global overlay](../../src/components/GlobalDataLoadingOverlay.tsx). Avoid local read spinners and loading flags. Use `data === undefined` when a placeholder layout is necessary.

## Writes and verification

Use local pending state and `Loader2` for button-driven writes. After success, call `mutate(key)` or a relevant invalidator such as `invalidateCompletionsCache`. Affected views should refresh automatically and pending state should clear after errors.
