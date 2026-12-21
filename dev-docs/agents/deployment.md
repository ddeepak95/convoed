# Git and production changes

## Agent handoff

Requests to push or merge into `main` end with an open pull request. Never push directly to `main` or bypass branch protection.

1. Work on a feature branch. Check the diff for unrelated changes, credentials and local data. Run `npm run check:commit` with the relevant feature checks before committing.
2. Include relevant guide updates, the [development log entry](development-log.md) and [verification results](testing.md) in the same pull request. Include a plan when the [planning rules](../../AGENTS.md#planning) call for one.
3. Verify the intended repository and base branch. Push the feature branch and open a PR against `main`, or update the existing PR for that branch. If auto-merge is already enabled, ask the user to disable it before pushing updates.
4. Share the PR link, checks run, any gaps and any pending migrations. Stop there. Leave review, owner verification statuses, auto-merge, merging, deployment monitoring and production database changes to the user.

## Developer release steps

The remaining sections are for the developer. Confirm the [full suite](testing.md) passed on the final revision before merging. Let the Git integration deploy the application. Verify the intended project, commit and environment and check deployment status for the merged revision.

## Owner auto-merge

This optional [workflow](../../.github/workflows/owner-review.yml) uses
the current repository's personal owner and default branch. Organization
repositories, other authors and PRs from forks need independent review.

To use it in your own fork, enable Actions, allow Actions to approve PRs,
enable native auto-merge and protect your default branch with a required
review. Target the fork explicitly. GitHub CLI may default to the upstream
repository.

Before enabling auto-merge, confirm the PR targets the intended repository and its
head matches the tested commit. As the owner, publish a successful commit
status named `local/check-merge/<PR number>` on that SHA, then enable
auto-merge for the same SHA. The workflow trusts this status as the
owner's confirmation that the local suite passed.

Disable auto-merge before updating a pending PR and repeat verification
for the new head. If GitHub accepts the approval but leaves the PR open,
check the remaining requirements and use the normal PR merge action when
allowed. Never override protection. Verify the merged revision.

## Production database

The developer performs these steps after merging the PR into `main`. Agents keep all database writes local.

1. If the approved PR contains no migrations, skip the production database step.
2. Verify the linked production project and use the [migrations](../../supabase/migrations/) from the merged revision. Review `npx supabase migration list --linked` and `npx supabase db push --linked --dry-run`.
3. Stop and report any unexpected differences or unrelated pending migrations. Apply only the approved migrations with `npx supabase db push --linked`. Never run ad hoc production edits or load [local fixtures](../guides/supabase-setup.md).
4. Recheck migration history and report the result. The developer checks the affected app workflow.
