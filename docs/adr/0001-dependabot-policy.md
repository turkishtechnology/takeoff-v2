# 0001. Dependabot policy

- Status: Accepted
- Date: 2026-12-11

## Context

Dependencies were updated with Renovate/Mend, a third-party service. That would
need access to a private company repository, which was rejected. `develop` is
protected: required `ci` and `check` jobs, branches must be up to date, one
approval. Every extra PR therefore costs a CI cycle and a lockfile rebase.

## Decision

Use GitHub's built-in Dependabot, configured in `.github/dependabot.yml`.

- Weekly run, Monday 06:00 Europe/Istanbul.
- One grouped PR for all npm patch/minor updates, one for
  `@turkish-technology/*` (Spar primitives), one for GitHub Actions. Major
  updates are ungrouped: one PR per dependency, reviewed alone.
- A `cooldown` (7 days default, 3 for patch, 14 for major) delays fresh
  releases; security updates ignore it.
- No auto-merge. Every update is a reviewable PR, approved and merged by hand.
- Majors that need planned work are held with `ignore` and a comment saying why
  and when to drop the entry (TypeScript 7, Vitest 5 and companions, jsdom 30,
  jest-dom 8, TanStack Table 9, Changesets 3).
- Only the root `directory: "/"` is listed. Dependabot reads
  `pnpm-workspace.yaml`; listing members too opened duplicate PRs.
- Changesets: the `Changeset Check` workflow lets a Dependabot PR pass without a
  changeset when it only touches devDependencies or private packages. If it
  bumps a runtime dependency of a published package, push a short `patch`
  changeset to the Dependabot branch.

## Consequences

- Fewer PRs and CI cycles; breaking upgrades never block routine ones.
- Held majors can be forgotten. Each `ignore` entry carries its reason so the
  next reader can revisit it.
- Dependabot PRs made with `GITHUB_TOKEN` events do not trigger every workflow,
  so some need a manual close/reopen to run `ci`.
