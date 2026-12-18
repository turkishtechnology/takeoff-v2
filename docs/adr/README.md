# Architecture Decision Records

Short records of decisions that shape how this repository is built, released and
maintained. An ADR says what was decided, why, and what it costs. It does not
replace the how-to docs ([CONTRIBUTING](../../CONTRIBUTING.md),
[release runbook](../release-runbook.md)); it explains why they say what they
say.

## When to write one

Write an ADR when a decision is hard to reverse, affects every contributor, or
will make a future reader ask "why is it like this?". Skip it for routine
changes.

## How

1. Copy [`0000-template.md`](./0000-template.md) to `NNNN-short-title.md` with
   the next number.
2. Fill it in. Keep it to about one page.
3. Open a PR. Status is `Accepted` once merged.
4. Never rewrite an accepted ADR. To change a decision, add a new ADR and mark
   the old one `Superseded by NNNN`.

## Index

| ADR                                                       | Title                                       | Status   |
| --------------------------------------------------------- | ------------------------------------------- | -------- |
| [0001](./0001-dependabot-policy.md)                       | Dependabot policy                           | Accepted |
| [0002](./0002-compatibility-boundary.md)                  | react-spar is the compatibility boundary    | Accepted |
| [0003](./0003-no-main-branch-docs-deploy-from-release.md) | Remove `main`; deploy docs from the release | Accepted |
| [0004](./0004-merge-queue-and-bypass.md)                  | Merge queue and admin bypass                | Accepted |
| [0005](./0005-heavy-components-ship-from-sub-paths.md)    | Heavy components ship from sub-paths        | Accepted |
