# FlightLoader contract

General rules:
[Component Authoring Contract](../component-authoring-contract.md).
Data-attribute rules:
[Data Attribute Vocabulary](../../packages/react-spar/docs/data-attribute-vocabulary.md).

## Contract

A branded loading card: logo, a plane taking off from a runway, a tagline, an
indeterminate bar and a status line.

| Decision area             | Contract                                                                                                                                                                                                                                                                                                                                 |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Behavior owner            | None beyond `status` semantics, identical to `Spinner`. Animation is CSS-only in the `flight-loader` recipe. Root is **react-enhancement** and polymorphic (`div` default), like `Card`.                                                                                                                                                 |
| Public API                | `<FlightLoader variant><FlightLoader.Logo src alt /><FlightLoader.Tagline>…</FlightLoader.Tagline><FlightLoader.Status>…</FlightLoader.Status></FlightLoader>`. `variant` reuses `SpinnerVariant` and drives the accent (plane tail, bar). Any part may be omitted.                                                                      |
| Public parts              | `FlightLoader.Logo` (`img`), `FlightLoader.Tagline` (`p`), `FlightLoader.Status` (`p`) — all react-enhancement and content-bearing, replacing flat `logo` / `tagline` / `statusText` props. The recipe fixes their visual order with CSS `order`, so consumers can write them in any order. Each throws outside the root (safe context). |
| Internal decorative slots | `scene` (runway + plane SVG) and `progress` (indeterminate bar), both `aria-hidden` and always rendered by the root.                                                                                                                                                                                                                     |
| Upstream Spar changes     | None.                                                                                                                                                                                                                                                                                                                                    |
| Explicit non-goals (v1)   | No full-screen overlay (compose with the consumer's own layout or `Dialog`), no determinate progress, no default brand assets or copy — logo, tagline and status text are always consumer-supplied.                                                                                                                                      |
| Implementation order      | 1. Contract. 2. Types/base/context/compound export/slot registry. 3. Root + parts. 4. `flight-loader` recipe. 5. Tests. 6. Docs page, API config, usage skill, changeset.                                                                                                                                                                |
| Blockers                  | None.                                                                                                                                                                                                                                                                                                                                    |

Both loaders keep motion under `prefers-reduced-motion: reduce` and only slow
it, matching `Spinner` / `Progress`: a loader that stops moving reads as frozen.
