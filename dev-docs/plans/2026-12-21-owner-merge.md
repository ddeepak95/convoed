# Owner pull requests

Keep main PR-only and require one review. Use GitHub native auto-merge as the
owner's per-PR opt-in after local verification. A workflow should approve only
the exact verified owner commit and never run PR code with write permissions.
Separate the existing restriction on who can update main from the rules that
require reviews, so administrators must also use PRs.

Verify the event filters, full local suite, repository settings and live PR
decision. If GitHub discounts the bot review, retain the review requirement
and report the outstanding approval.
