# Git and production changes

Use this guide for delivery, reviews and database releases.

1. Work on a feature branch. Check the diff for unrelated changes, credentials and local data. Run the full automated suite before committing and confirm the results still apply before merging or releasing.
2. Include relevant guide updates, the [development log entry](development-log.md) and [verification results](testing.md) in the same pull request. Include a plan when the [planning rules](../../AGENTS.md#planning) call for one.
3. Merge into `main` through a pull request. Never bypass branch protection, even when the account has permission to do so.
4. Let the Git integration deploy the application. Only deploy directly to Vercel when the user explicitly requests it. Verify the intended project, commit and environment before release.

## Production database

For a requested schema release, confirm the merged [migration history](../../supabase/migrations/) and the linked project against the intended production environment. Review `npx supabase migration list --linked` and `npx supabase db push --linked --dry-run`. Resolve unexpected differences before applying the reviewed migrations with `npx supabase db push --linked`.

Avoid ad hoc production schema edits. Verify migration history again. The developer checks the affected app workflow. Keep [local fixtures](../../LOCAL_SUPABASE.md) out of production.
