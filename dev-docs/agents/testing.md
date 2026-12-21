# Verification checklist

## During development

- **Do not run the full test suite after every change.** During development, run it only when explicitly requested. Otherwise, use targeted checks as needed to investigate an issue or verify a fix. Write regression tests as needed.
- The developer handles visual review and user-flow testing. Do not launch a browser, take screenshots or walk through the app unless explicitly asked.
- The checks in other topic guides follow this schedule.

## Before committing

Run `npm run check:commit` at the repository root. It considers staged, unstaged and untracked files since HEAD. The commands run on demand without Git hooks.

Preview with `npm run check:commit -- --dry-run`. The [selection rules](../../scripts/select-checks.mjs) match filenames. For shared code, add any missing checks by name, for example `npm run check:commit -- chatbots feedback-audio`. Use the filename without `test-` or its extension for any test in [scripts](../../scripts/).

| Change | Expected checks |
| --- | --- |
| Documentation only | Git whitespace check and local Markdown links. Review changed commands and examples. |
| TypeScript and JavaScript | ESLint on changed files, TypeScript and relevant feature tests. |
| Chatbot UI | Chatbot rendering and configuration tests. Reserve API and concurrency tests for backend changes. |
| Database or permissions | Include `db` for local SQL tests under [realistic roles](authorization.md). |
| AI or locales | Include `ai` for metering, `locales` for registry validation and the relevant provider tests. |

## Before merging into main or releasing

The developer handles this checklist. Agents run the full suite only when explicitly asked. A request to push or merge into `main` ends at the [PR handoff](deployment.md).

1. Fetch `origin/main` and use a clean checkout of the final revision. Follow [local setup](../guides/supabase-setup.md). Apply pending migrations with `npx supabase migration up --local`. Keep Docker and local Supabase running.
2. For the chatbot public API test, run `npm run dev` on `http://localhost:3000` with local Supabase enabled. The ElevenLabs integration tests also require local Supabase. Never point tests at a hosted database.
3. Run `npm run check:merge`. It checks the branch diff, documentation, TypeScript and locales, runs the local SQL suite, every `scripts/test-*.ts` and `scripts/test-*.mjs` file, the document index validator and the production build. The build already validates AI metering and the SQL suite includes chatbot database tests. Use `-- --dry-run` to inspect the commands without running them.
4. Reuse passing results for the same revision and environment. The runner stops at the first failed command. Report failures, missing prerequisites and checks left unrun in the [development log](development-log.md). After merging, verify deployment status.
