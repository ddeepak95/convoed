# Verification checklist

## During development

- **Do not run the full test suite after every change.** During development, run it only when explicitly requested. Otherwise, use targeted checks as needed to investigate an issue or verify a fix. Write regression tests as needed.
- The developer handles visual review and user-flow testing. Do not launch a browser, take screenshots or walk through the app unless explicitly asked.
- The checks in other topic guides follow this schedule.

## Before committing, merging or releasing

Run the full automated suite on the final changes before committing. Before merging or releasing, reuse passing results for the same revision and environment. Run the suite if results are missing, stale or the changes have been updated.

Run from the repository root. Include the automated test suites in [package scripts](../../package.json) and the checks below. Use the [local setup](../../LOCAL_SUPABASE.md) for integration tests. Report failures and any checks blocked by missing prerequisites.

| Area | Checks |
| --- | --- |
| TypeScript or React | Run `npx eslint` with the changed file paths and `npx tsc --noEmit`. |
| Database or permissions | Apply local migrations, then run `npx supabase test db --local`. Verify permitted and denied actions under [realistic roles](authorization.md). |
| AI integration | Run `npm run validate:ai-metering`. |
| Locales | Run `npm run validate:locales`. |
| Build configuration | Run `npm run build`. |
| Documentation | Check relative links, commands and referenced paths. Run `git diff --check`. |

Record what ran, what failed and any unverified behavior in the [development log](development-log.md). Distinguish developer-reported checks from automated results.
