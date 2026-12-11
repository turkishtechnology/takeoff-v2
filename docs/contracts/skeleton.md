# Skeleton contract

General rules:
[Component Authoring Contract](../component-authoring-contract.md).
Data-attribute rules:
[Data Attribute Vocabulary](../../packages/react-spar/docs/data-attribute-vocabulary.md).

## Data attributes

Skeleton is **v2-owned** with no upstream Spar primitive (Spinner precedent), so
its attributes are wrapper-emitted. Recorded here per rule 10.

- **Root carries the variants only:** `data-type` (`rectangle` | `circle` —
  silhouette, mapped from the `shape` prop per the Spinner precedent) and
  `data-animation` (`shimmer` | `none` — the recipe hides the
  `.tk-skeleton-shimmer` strip when `none`).
- **Dimensions are not data attributes.** `width`/`height` are continuous
  values, so the wrapper publishes them to the recipe through the
  `--tk-skeleton-width` / `--tk-skeleton-height` custom properties on the root.
