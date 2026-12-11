# 0004. Merge queue and admin bypass

- Status: Accepted
- Date: 2026-12-11

## Context

`develop` requires up-to-date branches. With parallel PRs, each merge forced
every other PR to rebase and re-run CI. Required status checks must also run on
queued commits.

## Decision

- Required checks on `develop`: `ci` (aggregate job) and `check` (Changeset
  Check); branches must be up to date; one approval.
- Merge queue is enabled. `ci.yml` and `changeset-check.yml` have a
  `merge_group` trigger. The changeset check is skipped in the queue because it
  was already checked on the PR.
- `delete_branch_on_merge` is on.
- Admin bypass of the protection is allowed only as a temporary measure while
  the audit follow-up work is merged in quick succession: green-CI PRs may be
  merged without a second approval. Bypass merges skip the merge queue. When
  that work ends, "Do not allow bypassing" is re-enabled.

## Consequences

- Concurrent PRs no longer rebase against each other by hand.
- Branch protection settings are not in the repository; this ADR is the record
  of what they should be.
- Until bypass is turned off again, review and queue guarantees are weaker than
  the settings above suggest.
