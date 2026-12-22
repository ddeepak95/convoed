# Supabase reads and writes

Use this guide for client data access and loading behavior.

## Reads

1. Add or extend a [query function](../../src/lib/queries/).
2. Wrap it in an [SWR hook](../../src/hooks/swr/). Include relevant IDs and filters in the key and use a null key until required inputs are available.
3. Consume the hook in the client page or component. Derive state from its data, using `useMemo` for expensive transformations.

Never import read functions directly into client pages or components. Server components, route handlers and server-only helpers can call query functions directly. For genuinely imperative event handlers, use [tracked wrappers](../../src/lib/swr/imperativeReads.ts).

The [SWR middleware](../../src/lib/swr/middleware.ts) tracks uncached reads alongside imperative reads in the [global overlay](../../src/components/GlobalDataLoadingOverlay.tsx). Cached refreshes remain interactive. Use null keys for closed dialogs and inactive sources. [Navigation](ui-conventions.md) uses a separate progress bar. Wrap views that already provide inline read feedback in [InlineReads](../../src/providers/InlineReads.tsx) to avoid a second full-screen loading transition. Avoid local read spinners and loading flags. Use `data === undefined` when a placeholder layout is necessary.

Use [useContentCreation](../../src/hooks/swr/useContentCreation.ts) for class and group defaults on creation pages. A group in the URL skips the group list read. Activity Edit loads the class and teacher assignment together and waits for the document selection before mounting the form. Preserve the initial form values during background refreshes and update both caches after successful saves.

Institution pages select data with [institutionView](../../src/lib/institutionNavigation.ts). Keep server query selection aligned with the active tab and settings subtab. A retained settings subtab must not trigger AI reads on Classes or Analytics.

## Writes and verification

Use local pending state and `Loader2` for button-driven writes. After success, call `mutate(key)` or a relevant invalidator such as `invalidateCompletionsCache`. Affected views should refresh automatically and pending state should clear after errors.
