# Project conventions

## Working agreements

- Inspect the current implementation and a comparable workflow before changing it.
- Read the relevant guides below before planning, editing or verifying a change.
- Work on a feature branch. Merge into `main` through a pull request. Never bypass branch protection.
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
- Run the [full automated suite](dev-docs/agents/testing.md) before committing or when explicitly requested. Before merging or releasing, rerun it only if passing results are missing or no longer apply. Report failures and gaps.
- Update affected topic guides when conventions change.
- Add one short [development log entry](dev-docs/agents/development-log.md) per meaningful change in the same pull request.
- Keep credentials, student information and other sensitive data out of documentation.
