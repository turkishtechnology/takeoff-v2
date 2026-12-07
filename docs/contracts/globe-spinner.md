# GlobeSpinner contract

General rules:
[Component Authoring Contract](../component-authoring-contract.md).
Data-attribute rules:
[Data Attribute Vocabulary](../../packages/react-spar/docs/data-attribute-vocabulary.md).

## Contract

A branded circular loader: an accent arc orbits a rotating globe, a plane leads
the arc and a short line of text rides inside it.

| Decision area             | Contract                                                                                                                                                                                                                                                                                                                                  |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Behavior owner            | None beyond `status` semantics, which follow `Spinner` exactly (default `role="status"` + `aria-label="Loading"`, dropped for `aria-labelledby` / `aria-hidden`). Animation is CSS-only in the `globe-spinner` recipe. No Spar primitive exists for a loader, so the root is **react-enhancement**, like `Spinner`.                       |
| Public API                | `<GlobeSpinner variant size aria-label><GlobeSpinner.Label>Widen your world</GlobeSpinner.Label></GlobeSpinner>`. `variant` reuses `SpinnerVariant` and drives the arc colour; `size` is `base` / `large` / `xlarge` (the text is unreadable below `base`). Arbitrary colours go through the `--tk-globe-spinner-accent` custom property. |
| Public parts              | `GlobeSpinner.Label` (react-enhancement) — content-bearing: the compound-only baseline forbids a flat `label` string prop. It renders an SVG `<text><textPath>` on the arc owned by the root, so it reads the path id from root context and throws outside the root.                                                                      |
| Internal decorative slots | `indicator` (the `aria-hidden` wrapper of the SVG), mirroring `Spinner`. The globe, track, arc and plane inside it carry fixed `tk-globe-spinner-*` classes but no slot, like `Spinner`'s dots. None is promoted: no consumer must place them and none owns semantics.                                                                    |
| Upstream Spar changes     | None. There is no Spar loader primitive and no behavior to delegate.                                                                                                                                                                                                                                                                      |
| Explicit non-goals (v1)   | No determinate `value`, no `color` prop (variant + custom property instead), no auto-fitting of long text (the label is stretched to the arc with `textLength`; keep it under ~20 characters), no image-based globe.                                                                                                                      |
| Implementation order      | 1. Contract. 2. Types/base/context/compound export/slot registry. 3. Root + Label. 4. `globe-spinner` recipe. 5. Tests. 6. Docs page, API config, usage skill, changeset.                                                                                                                                                                 |
| Blockers                  | None.                                                                                                                                                                                                                                                                                                                                     |
