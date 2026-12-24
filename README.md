# takeoff-v2

Monorepo for `@takeoff-ui/react-spar` — a React 19 component library that wraps
`@turkish-technology/spar` primitives with the Takeoff visual contract.

## Scope Guardrails

- This codebase targets `react-spar` only.
- `takeoff-ui` (Stencil) is a parity reference, not a build dependency.
- `@turkish-technology/spar` is the sole runtime primitive. It lives in this
  workspace as `packages/spar` and is linked into react-spar with `workspace:*`,
  so react-spar still pins the exact spar version it ships with.
- Tokens, icons, fonts, reset, recipes, and global styles are consumed from
  `@takeoff-design/tokens`, which `@takeoff-ui/react-spar` declares as a **peer
  dependency with a version range** (see `peerDependencies` in
  `packages/react-spar/package.json`) — consumers install both packages directly
  with `pnpm add @takeoff-ui/react-spar @takeoff-design/tokens`. A tokens
  release inside that range does not bump react-spar; Changesets updates the
  range only when tokens leaves it. The package does not bundle CSS — the token
  stylesheet must be imported explicitly by the consumer.
- `@takeoff-ui/vue-spar`, `@spar/utils`, and further monorepo splits are
  future-state ideas only. Do not document or implement them as active
  dependencies in this repo.

## React Compatibility Policy

- Consumer baseline: **React 19 only.**
- `@turkish-technology/spar@0.1.3` declares `react >=19.0.0` and
  `react-dom >=19.0.0` as peer dependencies.
- `@takeoff-ui/react-spar` must not claim React 18 support in package metadata,
  docs, demos, or acceptance criteria until `@turkish-technology/spar` publishes
  and validates an explicit React 18-compatible peer range.

## Workspace

- `packages/react-spar` — `@takeoff-ui/react-spar`, the published package
- `packages/spar` — `@turkish-technology/spar`, the headless primitives
  react-spar wraps (moved here from `turkishtechnology/spar` with its history)
- `apps/docs` — Docusaurus site for public docs and component demos
- `.agents/skills` — repo-local skills (per-component usage skills, component
  workflow, changelog)
- `docs/` — component authoring contract
- `.changeset` — changesets-driven release automation

## Documentation

- [Component authoring contract](./docs/component-authoring-contract.md) — layer
  responsibilities, the no-adapter-hook rule, the upstream-first rule, public
  compound policy, and the review checklist
- [Coding standards](./packages/react-spar/docs/coding-standards.md)
- [Data attribute vocabulary](./packages/react-spar/docs/data-attribute-vocabulary.md)

AI skills — consuming the library:

- [`.agents/skills/takeoff-ui`](./.agents/skills/takeoff-ui/SKILL.md) — the
  entry point: install, provider, theming, the slot/customization model, and the
  component map that routes to the per-component skills
- `.agents/skills/takeoff-<component>` — one skill per shipped component
  (`takeoff-accordion` … `takeoff-tooltip`), each with import, examples, key
  props, accessibility notes, and a verbatim Copy-page doc under `references/`

AI workflows — building the library:

- [`.agents/skills/takeoff-component-workflow`](./.agents/skills/takeoff-component-workflow/SKILL.md)
  — contract / implement / review / fix-blockers / final-verify modes for
  component work
- [`.agents/skills/generate-component-docs`](./.agents/skills/generate-component-docs/SKILL.md)
  — generate a component's Docusaurus documentation page
- [`.agents/skills/generate-changelog`](./.agents/skills/generate-changelog/SKILL.md)
  — append a release entry to the docs changelog

## Getting started

```bash
pnpm install
pnpm dev:docs    # Docusaurus dev server
pnpm --filter @takeoff-ui/react-spar test
pnpm --filter @takeoff-ui/react-spar build
```

### Cleaning

```bash
pnpm clean            # build outputs + caches (dist, build, .docusaurus, .turbo, .vite, docs webpack cache)
pnpm clean:modules    # every node_modules (run pnpm install after)
pnpm clean:all        # clean + clean:modules + delete pnpm-lock.yaml — full reset
```

## Validation workflow

The workspace is split into **pure validation boundaries** and **prep / build
steps**. CI calls each by name so the log makes the intent obvious.

| Command                                              | Guarantee                                                                                                                                                                                                                            |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm check-types`                                   | Each package runs `tsc --noEmit`. Turbo builds upstream workspace packages first, because react-spar's types read spar's built `dist`.                                                                                               |
| `pnpm lint`                                          | Pure. Each package runs `eslint .` only.                                                                                                                                                                                             |
| `pnpm --filter @takeoff-ui/react-spar test`          | Vitest. Reads react-spar source, and spar through its built `dist`: run `pnpm turbo build --filter=@turkish-technology/spar` once first (turbo's `test` task does it for you).                                                       |
| `pnpm --filter @takeoff-ui/react-spar test:coverage` | The same run with V8 coverage. Fails when coverage drops below the thresholds in `packages/react-spar/vitest.config.ts`. This is the variant CI runs.                                                                                |
| `pnpm test`                                          | Every package's `test` script via turbo (spar, react-spar and tokens all use Vitest), after building upstream workspace packages.                                                                                                    |
| `pnpm --filter docs gen:api:check`                   | Doc-integrity gate. Re-runs the docs API codegen and fails CI if it changes any page in `apps/docs/docs/components`.                                                                                                                 |
| `pnpm build`                                         | Builds packages then the docs site (turbo respects `^build`). The docs `prebuild` hook builds the workspace packages (`build:deps`) and runs `gen:api` plus the other generators, so a direct `pnpm --filter docs build` also works. |
| `pnpm dev:docs`                                      | Dev server. The docs `predev` hook performs the same prep as `prebuild`.                                                                                                                                                             |

Why the split matters:

- `apps/docs/tsconfig.json` path-aliases `@takeoff-ui/react-spar` to source.
  That removes the previous `precheck-types` hook that ran the package's full
  ESM + CJS + DTS build before every typecheck.
- Codegen and package builds remain available as named scripts (`gen:api`,
  `build:deps`) used by `predev` / `prebuild` and CI's build step. They are not
  implicit side effects of validation.
- The docs API tables (the `api-tables` block in
  `apps/docs/docs/components/<component>.mdx`) are committed and verified for
  drift in CI; do not edit them by hand.
