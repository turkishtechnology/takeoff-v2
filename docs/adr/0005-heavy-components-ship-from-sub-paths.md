# 0005. Heavy components ship from sub-paths with optional peer dependencies

- Status: Accepted
- Date: 2026-12-13

## Context

Some components wrap a large third-party engine: Editor (Tiptap/ProseMirror),
and later Chart and similar. Shipping the engine as a normal `dependency` of
`@takeoff-ui/react-spar` has costs that tree-shaking does not remove:

1. **Lockfile and security scanning.** Every react-spar user gets the engine and
   its transitive packages in their lockfile, even if they never render the
   component. Tiptap alone adds about 94 lockfile entries. SCA tools (npm audit,
   Snyk, Fortify) then report findings in packages the team does not use.
2. **Install weight.** Everyone downloads and installs it.
3. **Bundle size without tree-shaking.** ESM consumers drop unused component
   files (`sideEffects: false`, per-file output, #370). CJS consumers and
   bundlers that do not tree-shake pull the engine in. Measured while building
   Editor: whole-entry ESM 246 kB to 375 kB gzip and CJS 275 kB to 451 kB.

Bundle size on ESM was not the deciding reason; points 1 to 3 together were.

## Decision

A component whose engine is heavy ships from its own sub-path, with the engine
as an **optional peer dependency**:

- Import path `@takeoff-ui/react-spar/<entry>` (first one: `/editor`). The
  component is not exported from the root entry.
- The engine packages are `peerDependencies` with `peerDependenciesMeta`
  `optional: true`, and `devDependencies` for the repo's own build and tests.
  They are never bundled (tsup `external`).
- The sub-path has its own `exports` entry (`types`, `import`, `require`), its
  own "use client" boundary file, and its own size-limit entries. The root entry
  keeps its original size budget.
- Source lives in `src/components/<name>/` like any component. The manifest
  (`component.json`) sets `"entry": "<entry>"` and `src/entries/<entry>.ts`
  re-exports it; the registry generator leaves it out of the root barrel.
- The docs page and the component skill state the import path and the install
  command for the peers.

**When a component is "heavy".** Use a sub-path when the engine is not already a
dependency and at least one holds:

- it adds more than about 50 kB gzip to a bundle that uses it, or
- it adds more than about 10 packages to the consumer's lockfile, or
- it is a specialised engine most apps will never render (rich text, charts,
  maps, PDF, code editors).

Smaller engines stay normal dependencies.

**Existing components are exempt.** Table (TanStack Table), Calendar
(react-day-picker), PhoneInput (libphonenumber-js) and CurrencyInput stay on the
root entry with normal dependencies. Moving them would break existing users (ADR
0002), so this rule applies to new components only.

When a peer is missing, the bundler or Node reports
`Cannot find package '@tiptap/react'` from react-spar's `editor` file. The
component's docs page and skill list the install command so that error has an
obvious fix.

## Consequences

- Teams that never import the sub-path never see the engine in their lockfile or
  audit reports.
- Users of the component install the peers themselves and pick compatible
  versions inside the declared range.
- Raising the peer range's major is a breaking change for that component's
  users; keep the component's public API free of engine types so that engine
  upgrades stay internal where possible.
- One extra entry per heavy component to build, document and size-check. The
  first one, Editor, is unreleased, so this is not a breaking change.
