# Organize development documentation

## Goal

Keep project-wide instructions short and make task-specific guidance, plans and development history discoverable.

## Approach

1. Audit the 32 existing files against the implementation. Move reusable guidance to `dev-docs/guides/`, design records to `dev-docs/plans/` and images to `dev-docs/assets/`. Retire superseded instructions when their replacement is verified. Fix moved links and references in current code and tools. Leave versioned migrations unchanged.
2. Create eight topic guides and a development log under `dev-docs/agents/`. Link them from the root instructions.
3. Reserve dated Markdown plans for complex or multi-session work, architecture or authorization changes, significant database changes and explicit planning requests. Keep revisions together and record outcomes in the development log.
4. Document the existing pull request and Git deployment rules. Keep application behavior and database schema unchanged.

## Verification

Check the original file inventory, relative links, command names and Git diff. Confirm that source and tool edits only update documentation paths. Record the checks and any remaining issues in the development log.
