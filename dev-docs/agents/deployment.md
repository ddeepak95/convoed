# Git and production changes

Use this guide for delivery, reviews and database releases.

1. Work on a feature branch. Check the diff for unrelated changes, credentials and local data. Run `npm run check:commit` with the relevant feature checks before committing.
2. Include relevant guide updates, the [development log entry](development-log.md) and [verification results](testing.md) in the same pull request. Include a plan when the [planning rules](../../AGENTS.md#planning) call for one.
3. Before merging into `main`, confirm `npm run check:merge` passed on the final revision. Wait for the user's explicit permission to merge the specific pull request. Never bypass branch protection.
4. Let the Git integration deploy the application. Only deploy directly to Vercel when the user explicitly requests it. Verify the intended project, commit and environment before release. After merging, check deployment status for the merged revision.

## Owner auto-merge

This optional [workflow](../../.github/workflows/owner-review.yml) uses
the current repository's personal owner and default branch. Organization
repositories, other authors and PRs from forks need independent review.

To use it in your own fork, enable Actions, allow Actions to approve PRs,
enable native auto-merge and protect your default branch with a required
review. Target the fork explicitly. GitHub CLI may default to the upstream
repository.

After steps 1?3, confirm the PR targets the intended repository and its
head matches the tested commit. As the owner, publish a successful commit
status named `local/check-merge/<PR number>` on that SHA, then enable
auto-merge for the same SHA. The workflow trusts this status as the
owner's confirmation that the local suite passed.

Disable auto-merge before updating a pending PR and repeat verification
for the new head. If GitHub accepts the approval but leaves the PR open,
check the remaining requirements and use the normal PR merge action when
allowed. Never override protection. Verify the merged revision.

## Production database

Permission to commit, push a branch, open a PR or deploy the app does not authorize production database changes. Keep all database writes local until the user explicitly approves merging this PR into `main` and the merge completes.

1. If the approved PR contains no migrations, skip the production database step.
2. Verify the linked production project and use the [migrations](../../supabase/migrations/) from the merged revision. Review `npx supabase migration list --linked` and `npx supabase db push --linked --dry-run`.
3. Stop and report any unexpected differences or unrelated pending migrations. Apply only the approved migrations with `npx supabase db push --linked`. Never run ad hoc production edits or load [local fixtures](../guides/supabase-setup.md).
4. Recheck migration history and report the result. The developer checks the affected app workflow.
