# Project conventions

## Working agreements

- Inspect the current implementation and a comparable workflow before changing it.
- Read the relevant guides below before planning, editing or verifying a change.
- Work on a feature branch. Merge into `main` through a pull request only with the user's explicit approval for that merge. Never bypass branch protection.
- **Make database changes only in local Supabase.** The sole exception is applying the corresponding production migrations after the user explicitly approves the merge and the PR lands on `main`. Follow the [release procedure](dev-docs/agents/deployment.md#production-database).
- Deploy through Git. Never deploy directly to Vercel unless the user explicitly requests it.

## Planning

- Proceed directly on straightforward tasks unless the user requests a plan. Read existing plans only when relevant.
- For complex features, architectural or authorization changes, significant database changes, multi-session work or an explicit planning request, create or update `YYYY-MM-DD-short-topic.md` in [dev-docs/plans/](dev-docs/plans/) before implementation. Link it in your response.
- Include the goal, scope, approach, decisions, open questions and verification steps as applicable. Keep revisions in the same file and include it in the pull request.
- If the current mode prevents writing files, present the plan in chat and save it as soon as edits are allowed, before implementation.

## Guide index

| When working on | Read |
| --- | --- |
| Permissions, roles and row-level security | [Authorization](dev-docs/agents/authorization.md) |
| Components, forms and navigation | [UI conventions](dev-docs/agents/ui-conventions.md) |
| Supabase reads, SWR, loading and caching | [Data fetching](dev-docs/agents/data-fetching.md) |
| Local setup, migrations and SQL functions | [Database](dev-docs/agents/database.md) |
| AI configuration, metering and logging | [AI integration](dev-docs/agents/ai-integration.md) |
| Language codes and labels | [Locales](dev-docs/agents/locales.md) |
| Checks and verification | [Testing](dev-docs/agents/testing.md) |
| Pull requests and production changes | [Deployment](dev-docs/agents/deployment.md) |
| Recent decisions, regressions and unfinished work | [Development log](dev-docs/agents/development-log.md) |

Use [technical guides](dev-docs/guides/) for feature workflows and [assets](dev-docs/assets/) for design images.
Check [historical plans](dev-docs/plans/) against the current implementation before reusing them.

## Finishing a change

- **Do not run the full test suite after every change.** During development, run only targeted checks when needed. The developer handles visual and user-flow checks unless they explicitly ask the agent to do them.
- Before committing, run `npm run check:commit` and include any relevant suites missed by path matching. Reserve the [full suite](dev-docs/agents/testing.md) (`npm run check:merge`) for merging into `main`, releasing or an explicit request. Reuse passing results for the same revision and environment. Report failures and gaps.
- Review documentation with every change. Update the [README](README.md), affected developer guides and agent instructions in the same PR whenever behavior, setup, commands, permissions or workflows change. Fix stale links and examples. Skip edits when the docs are already accurate.
- Add one short [development log entry](dev-docs/agents/development-log.md) per meaningful change in the same pull request.
- Keep credentials, student information and other sensitive data out of documentation.
