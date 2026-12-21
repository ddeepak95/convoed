# UI and navigation

Use this guide for screens, forms and route transitions.

- Inspect a comparable control on the same screen or in the same workflow. Reuse its shared components, spacing, interaction patterns and feedback.
- In settings, use the shared `Input` for short text. Place optional explanations in an `InfoTooltip` beside the label. Keep essential instructions and validation visible. Follow [General settings](../../src/components/Teacher/Classes/Settings/GeneralSettingsSection.tsx).
- For programmatic client navigation, use [`useTrackedRouter`](../../src/hooks/useTrackedRouter.ts). It connects transitions to the global loading overlay. Import other hooks such as `useParams` and `useSearchParams` from `next/navigation`.
- Add `loading.tsx` beside slow route pages. See the [teacher route fallback](../../src/app/teacher/loading.tsx). Follow [data fetching](data-fetching.md) for reads and button-driven writes.

The developer handles visual and flow checks, including responsive layouts, keyboard interaction, validation, pending states and return navigation. Follow the [testing schedule](testing.md).
