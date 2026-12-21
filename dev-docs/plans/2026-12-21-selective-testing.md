# Selective testing

## Goal

Keep iteration fast and run comprehensive automation before merging into main.
Visual and user-flow review stays with the developer.

## Approach

- Provide an on-demand commit check for changed files and relevant features. Support explicit additions for shared code and a dry run to inspect the selection.
- Discover all TypeScript test scripts for merge checks. Separate tests requiring server-only imports from React rendering tests. Use local Supabase for database and integration checks.
- Run SQL coverage once, include the document index check, and let the production build validate AI metering.
- Align the root instructions, verification guide, release checklist and README. Avoid automatic Git hooks.

## Verification

Exercise the selection logic with representative paths. Check all test files appear in the merge dry run, validate newly registered test groups and keep a full run for the merge.
