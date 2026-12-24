# AGENTS.md

## Repository purpose

This repository builds `@takeoff-ui/react-spar`, a thin React wrapper layer for
Takeoff components built on top of Spar primitives.

This package should not hide upstream Spar behavior problems.

If a behavior belongs in Spar, fix Spar first. Spar lives in this workspace
(`packages/spar`); ship the fix as its own PR before the react-spar change. One
PR is fine only for the exceptions in CONTRIBUTING.md → "Keep PRs small".

## Required workflow

For component work, use:

```txt
.agents/skills/takeoff-component-workflow/SKILL.md
```

Before component work, read:

```txt
docs/component-authoring-contract.md
```

## Using the components

The workflow above is for _building_ this library. When _consuming_
`@takeoff-ui/react-spar` — adding a button, wiring a form, styling a table —
start from the usage skills instead:

```txt
.agents/skills/takeoff-ui/SKILL.md
```

It covers install, provider, theming, and the slot/customization model, and its
component map routes to a per-component skill for every shipped component
(`.agents/skills/takeoff-<component>/SKILL.md`, e.g. `takeoff-button`,
`takeoff-slider`, `takeoff-table`). Prefer these over hand-rolling markup —
every shipped component has one.

## Supported AI commands

```txt
contract <ComponentName>
implement <ComponentName>
migrate v1 <path>
review current branch
fix review blockers only
final verify
```

## Non-negotiable rules

> These are quick-reference bullets. The canonical, full statements (with
> rationale, exceptions, and review checklist) live in
> [`docs/component-authoring-contract.md`](./docs/component-authoring-contract.md).
> Update the contract first, then sync these bullets — not the other way.

- No component implementation before a contract.
- No adapter hooks by default.
- No `use<Component>Adapter.ts` unless explicitly approved.
- Fix Spar first when behavior/API belongs to Spar.
- The wrapper may own behavior only in the cases listed under "When the wrapper
  may own behavior" in the contract (no behavior, third-party engine, domain
  state, state bridge over Spar, pending upstream).
- react-spar should stay thin.
- Do not expose full Spar props through public wrapper types.
- Wrapper Props inherit Spar props **only** via `Pick<SparXxxProps, ...>` with a
  mandatory intent comment above naming what is EXCLUDED. Enforced by
  `pnpm --filter @takeoff-ui/react-spar lint:spar-pick`.
- DOM-rendering wrappers are polymorphic:
  `PolymorphicProps<TDefault, T, OwnProps & Pick<Spar..., ...>>`. State-only
  roots (e.g. Tooltip/Drawer root) are exempt. `asChild` is not supported (Spar
  doesn't implement it).
- Wrapper naming follows Spar verbatim — no local synonyms (`isLoading`, not
  `loading`; `isPressed`, not `pressed`).
- Render-prop children from Spar are exposed only where the wrapper has no
  invariant visual chrome. Pick `'children'` from Spar where applicable; do not
  pick on wrappers like AccordionTrigger whose anatomy wraps the content.
- Do not expose decorative parts as public compound components by default.
- Every user-facing string (visible text and accessible names) is customizable,
  with English defaults in the component's `defaults.ts`. See "User-facing
  strings" in the contract.
- Do not create extra markdown architecture files unless explicitly requested.
- Keep outputs source-backed and concise.

## Validation

Use the repo's package scripts for validation.

Component work should run:

```txt
pnpm --filter @takeoff-ui/react-spar check-types
pnpm --filter @takeoff-ui/react-spar lint
pnpm --filter @takeoff-ui/react-spar build
pnpm --filter @takeoff-ui/react-spar test:coverage
```

The full merge checklist lives in
[`packages/react-spar/docs/coding-standards.md`](./packages/react-spar/docs/coding-standards.md#merge-checklist).

Before opening a PR, run `pnpm verify` (everything CI runs; `pnpm verify:full`
adds browser tests and bundle size).

If Spar was changed, also run Spar package tests/typecheck.

Keep PRs small: ship Spar changes and the react-spar wrapper as separate PRs,
Spar first (see CONTRIBUTING.md → "Keep PRs small").
