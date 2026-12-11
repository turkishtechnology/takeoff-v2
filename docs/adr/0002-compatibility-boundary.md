# 0002. react-spar is the compatibility boundary

- Status: Accepted
- Date: 2026-12-11

## Context

The workspace publishes several packages. `@takeoff-ui/react-spar` is what
consumers install. `packages/spar` holds the primitives that react-spar wraps;
it is not used directly from outside right now. Treating both as public API
would slow Spar work for no consumer benefit, while breaking react-spar would
break real users.

## Decision

- react-spar is the compatibility boundary. Its public API (exports, import
  paths, prop types), published output, DOM structure and user-visible behaviour
  stay backward compatible.
- Spar is internal. Backward-incompatible changes inside Spar are acceptable, as
  long as react-spar's boundary above does not change.
- If a Spar change would alter react-spar's visible behaviour, that is a
  react-spar breaking change. Stop and decide explicitly; do not ship it as a
  routine change.
- Do not force changes on existing users: no npm scope renames, no narrowing of
  `engines`, no removing published subpaths, no moving public API between
  packages. If something is truly wrong and the fix is breaking, raise it first.
- Behaviour belongs in Spar (`AGENTS.md`, component authoring contract); when
  moving it there, DOM, `data-*` and `aria-*` output must stay identical.

## Consequences

- Spar can be refactored freely (new primitives, hooks, exports).
- Some known inconsistencies stay (three npm scopes, mixed licenses and
  toolchains) until a non-breaking path exists.
- Changesets bump level follows react-spar's observable surface, per
  [CONTRIBUTING](../../CONTRIBUTING.md#bump-level-guide).
