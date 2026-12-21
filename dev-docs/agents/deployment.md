# Git and production changes

## Agent handoff

Requests to push or merge into `main` end with an open pull request. Never push directly to `main` or bypass branch protection.

1. Work on a feature branch. Check the diff for unrelated changes, credentials and local data. Run `npm run check:commit` with the relevant feature checks before committing.
2. Include relevant guide updates, the [development log entry](development-log.md) and [verification results](testing.md) in the same pull request. Include a plan when the [planning rules](../../AGENTS.md#planning) call for one.
3. Verify the intended repository and base branch. Push the feature branch and open a PR against `main`, or update the existing PR for that branch. If auto-merge is already enabled, ask the user to disable it before pushing updates.
4. Share the PR link, checks run, any gaps and any pending migrations. Stop there. Leave review, merging, deployment monitoring and production database changes to the user.

## Developer release steps

The remaining sections are for the developer. Confirm the [full suite](testing.md) passed on the final revision before merging. Let the Git integration deploy the application. Verify the intended project, commit and environment and check deployment status for the merged revision.

Review the changes and merge through GitHub once the branch requirements are met. The `main` ruleset requires a pull request and allows the owner to merge manually without a second reviewer.

## Production database

The developer performs these steps after merging the PR into `main`. Agents keep all database writes local.

1. If the approved PR contains no migrations, skip the production database step.
2. Verify the linked production project and use the [migrations](../../supabase/migrations/) from the merged revision. Review `npx supabase migration list --linked` and `npx supabase db push --linked --dry-run`.
3. Stop and report any unexpected differences or unrelated pending migrations. Apply only the approved migrations with `npx supabase db push --linked`. Never run ad hoc production edits or load [local fixtures](../guides/supabase-setup.md).
4. Recheck migration history and report the result. The developer checks the affected app workflow.
