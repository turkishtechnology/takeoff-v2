# 0003. Remove `main`; deploy docs from the release

- Status: Accepted
- Date: 2026-12-11

## Context

`develop` was the real integration and publish branch (npm publish ran from it).
`main` existed only to deploy the docs site: a "Release: … to the docs site" PR
from `develop` to `main` triggered the deploy. `main` had no branch protection
and diverged from `develop`, and the docs lagged behind published releases.

## Decision

- `develop` is the only long-lived branch.
- The `deploy-docs` job in `.github/workflows/release.yml` runs after the
  publish job succeeds (`needs: release`) and calls `deploy-docs.yml`, which is
  `workflow_call` plus manual `workflow_dispatch`.
- AWS access uses OIDC; the deploy role trusts `develop`.
- `main` was deleted after the first release-triggered deploy succeeded. Its
  last commit is kept as the tag `archive/main`.

## Consequences

- Docs always match the last published release; no extra PR per release.
- Docs-only changes do not deploy until the next release (or a manual dispatch).
- The AWS deploy role trust policy is tied to `develop`; renaming the branch
  requires an infra change.
- Workflows still mentioning `main` in branch filters are harmless leftovers.
