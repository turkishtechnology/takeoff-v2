# Contributing

This monorepo uses [Changesets](https://github.com/changesets/changesets) for
versioning and publishing.

## Workflow

1. Branch from `develop`, work on your change.
2. **Before opening a PR**, add a changeset:

   ```bash
   pnpm changeset
   ```

   The CLI will ask:
   - which packages changed
   - the semver bump level for each (`patch` / `minor` / `major`)
   - a one-line summary that lands in the package's `CHANGELOG.md`

   A markdown file appears under `.changeset/`. Commit it with your code.

3. Open the PR. The Changeset Bot comments with a preview of the impending
   release; the `changeset-check` job fails if no changeset is present (override
   below).

4. Merge to `develop`. The Changesets bot opens (or updates) a single **Version
   Packages PR** that aggregates all pending changesets. Merging that PR
   triggers the real `latest` publish to npm.

   (Pre-release builds: run the **Release** workflow by hand from the Actions
   tab on a branch with pending changesets. It publishes `<version>-next-<sha>`
   under the `next` dist-tag only; `latest` and real version numbers are never
   touched. See the release runbook.)

## Verify before you push

```bash
pnpm verify        # what CI runs: lint, generated files, types, tests, build
pnpm verify:full   # also browser tests (needs Chromium) and bundle size limits
```

`pnpm verify` keeps going after a failure and prints a summary, so you see every
red step in one run. Useful flags: `--bail` (stop at the first failure),
`--only lint,test`, `--skip build`, `--list`. It does not run the markdown link
check (`links` job); run `lychee` if you touched many links. A guard inside the
script fails when `ci.yml` gains a `pnpm` command it does not run, so the two
cannot drift apart (`pnpm verify --check-ci` runs only that guard).

## Keep PRs small: split Spar and react-spar

A component PR that adds both a Spar primitive and its `react-spar` wrapper is
hard to review: two layers, two sets of rules (Spar owns behaviour, `react-spar`
stays a thin wrapper). Split by layer:

1. **Spar PR first** (`packages/spar`): the primitive, its tests and its docs.
   Add a changeset for `@turkish-technology/spar`.
2. **react-spar PR second** (`packages/react-spar`): the wrapper, contract,
   skill, docs page and tests, on top of the merged Spar change. Add a changeset
   for `@takeoff-ui/react-spar`.

Open the react-spar PR as a draft stacked on the Spar branch if you want to work
in parallel, and retarget it to `develop` once the Spar PR merges.

Exceptions, where one PR is fine: a Spar fix of a few lines that the wrapper
needs (say so in the description), or a change that touches only one layer. When
a PR is large for another reason (a new component with many parts), split it by
part before asking for review.

## Bump level guide

| Change                                                                                    | Level   |
| ----------------------------------------------------------------------------------------- | ------- |
| Bug fix, internal refactor with no API change, style tweak                                | `patch` |
| New prop, new exported component, additive token, new opt-in behavior                     | `minor` |
| Removed/renamed prop, removed component, default behavior change, breaking type signature | `major` |

For prerelease (`0.x`) packages, `minor` and `major` follow npm's prerelease
rules — `0.1.0` → `0.2.0` is treated as breaking by Changesets.

## Cross-package bumps

You don't need to write a changeset for downstream packages. When you bump
`@takeoff-design/tokens`, Changesets automatically propagates a `patch` bump to
every workspace package that depends on it — currently `@takeoff-ui/react-spar`
(peer dependency) and `@takeoff-design/tailwind` (direct dependency). The
`updateInternalDependencies` config controls this.

This means a single changeset on `tokens` typically produces three CHANGELOG
entries in the Version Packages PR. That's expected, not a bug.

## When to skip a changeset

For changes that don't ship to npm — docs site copy, internal scripts, repo
config, CI workflows, the `apps/docs` package — **add the `release:none` label**
to the PR.

The `changeset-check` workflow looks for that label and skips the missing-
changeset error, so the PR can merge without dropping a placeholder file into
`.changeset/`.

If you can't apply the label for some reason (automation, restricted
permissions), the fallback is an empty changeset:

```bash
pnpm changeset --empty
```

This commits a `.changeset/<random>.md` with no body. Changesets consumes it the
next time a Version Packages PR is opened. Prefer the label when you can — it
leaves no trace in the repo.

### Dependabot PRs

Dependabot PRs need neither the label nor an empty changeset when they only bump
devDependencies or private packages (root, `apps/*`, `infra`): the
`changeset-check` workflow sees that through
`tools/check-dependabot-release-impact.mjs` and passes. When a Dependabot PR
bumps a `dependencies` / `peerDependencies` / `optionalDependencies` entry of a
published package, consumers install the new version, so push a `patch`
changeset for that package to the Dependabot branch, e.g.:

```md
---
'@takeoff-ui/react-spar': patch
---

Update `libphonenumber-js` from 1.13.17 to 1.13.18.
```

## What NOT to do

- Don't write changeset summaries from commit message subjects — write them for
  the changelog reader. "Fixed bug" is useless; "Select panel no longer steals
  focus when opened with a controlled `defaultValue`" is useful.
- Don't bump versions in `package.json` by hand. Changesets owns the
  `package.json` `version` field once a release PR is created.
- Don't publish from a feature branch. All releases go through the Version
  Packages PR flow.
- Don't use a caret (`^`) range when one workspace package depends on another.
  Internal deps are exact-pinned to prevent runtime version drift in consumers.

## Security overrides

`pnpm audit` findings in transitive packages are fixed through `pnpm.overrides`
in the root `package.json`. Two things are easy to miss:

- The pins go stale. Re-run `pnpm audit` after a Dependabot batch lands and
  raise or drop overrides that no longer apply. Use `pnpm audit --prod` to see
  what can reach consumers; everything else is docs or tooling.
- The root `vite` devDependency only exists so vitest's `vite` peer resolves to
  a patched release (an override does not move a peer). Drop it once vitest's
  own resolution is past the advisory.

`pnpm-lock.yaml` is in `.prettierignore`: pnpm writes it, and a Prettier pass
from the pre-commit hook would rewrite every line.

## Two changelogs, one source of truth

We publish release information in two places, with **different audiences**:

1. **Package CHANGELOG.md** (`packages/*/CHANGELOG.md`) — generated by
   Changesets from the summary you write in `.changeset/*.md`. Per-package,
   technical, lists every patch including transitive bumps. Read by engineers
   debugging a specific version or auditing what shipped.
2. **Docs changelog** (`apps/docs/src/data/changelog.ts`, rendered at
   `/changelog`) — hand-written narrative entries grouped per release across the
   whole platform. Read by consumers deciding whether to upgrade and migrating
   breaking changes. One entry per stable release.

The docs page **embeds** the parsed package CHANGELOG bodies under a "Package
details" disclosure on each entry — so the docs changelog stays focused on the
narrative while still surfacing per-package detail. This is wired by the
`package-changelogs` Docusaurus plugin in `apps/docs/plugins/`; entries opt in
by setting `packageVersions` (see [Release Runbook](docs/release-runbook.md)).

As a contributor you only write **one** thing: a good changeset summary. The
docs changelog is written by the release manager at release time, pulling your
summary in.

## Writing a changeset summary that lands well in both places

Your `.changeset/*.md` summary serves two readers:

- Engineers scanning `packages/react-spar/CHANGELOG.md` for "what shipped in
  0.1.4?" — they want the technical specifics.
- The release manager assembling the docs entry — they paraphrase your summary
  into the user-facing narrative. The clearer your summary, the less they have
  to guess.

Good summaries:

- Name the public API surface that changed (component, prop, token, exported
  type).
- For breaking changes, include a one-line before/after if it fits — the release
  manager will lift this verbatim into the docs entry's before/after code block.
- Explain the **why** when it's non-obvious (compliance, migration off a
  deprecated upstream, parity with Spar).

Bad summaries: `"Fix Select"`, `"Refactor"`, `"Updates per review"`.

## Release ownership

| Step                               | Who             | When                           |
| ---------------------------------- | --------------- | ------------------------------ |
| Add a changeset to your PR         | PR author       | Before opening the PR          |
| Review & merge the PR to `develop` | Reviewer        | Normal PR flow                 |
| Merge the Version Packages PR      | Release manager | When ready to cut a release    |
| `latest` publish to npm            | CI              | Automatic on Version PR merge  |
| Write the docs changelog entry     | Release manager | After the stable publish lands |

Release-manager-specific steps live in
[Release Runbook](docs/release-runbook.md).
