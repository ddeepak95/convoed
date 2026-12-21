# UI and navigation

Use this guide for screens, forms and route transitions.

- Inspect a comparable control on the same screen or in the same workflow. Reuse its shared components, spacing, interaction patterns and feedback.
- In settings, use the shared `Input` for short text. Place optional explanations in an `InfoTooltip` beside the label. Keep essential instructions and validation visible. Follow [General settings](../../src/components/Teacher/Classes/Settings/GeneralSettingsSection.tsx).
- For programmatic client navigation, use [`useTrackedRouter`](../../src/hooks/useTrackedRouter.ts). It connects transitions to the global loading overlay. Import other hooks such as `useParams` and `useSearchParams` from `next/navigation`.
- Add `loading.tsx` beside slow route pages. See the [teacher route fallback](../../src/app/teacher/loading.tsx). Follow [data fetching](data-fetching.md) for reads and button-driven writes.

The developer handles visual and flow checks, including responsive layouts, keyboard interaction, validation, pending states and return navigation. Follow the [testing schedule](testing.md).

## Read-only views

Use the [display components](../../src/components/ui/display.tsx) for static values.
Pair a `DisplayField` label with `DisplayText` for short values, `DisplayBlock` for
long prompts, `DisplayBoolean` for status or `DisplayList` for short lists.
Use `emptyText` for a specific fallback when “Not set” or “None” needs context.
Use `inline` on `DisplayField` for short label and value pairs that can wrap on narrow screens.
Keep domain rules in the view, as in the [template configuration](../../src/components/Teacher/Templates/TemplateConfiguration.tsx) and [activity details](../../src/components/Teacher/Assignments/ActivityDetails.tsx).

```tsx
<DisplayField inline label="File upload required">
  <DisplayBoolean value={required} trueLabel="Yes" falseLabel="No" />
</DisplayField>
```

When a long dialog opens, focus the visible heading with `tabIndex={-1}` and
restore focus to the opener on close. Keep actions and disclosures keyboard accessible.
