# Radio contract

General rules:
[Component Authoring Contract](../component-authoring-contract.md).
Data-attribute rules:
[Data Attribute Vocabulary](../../packages/react-spar/docs/data-attribute-vocabulary.md).

## Data attributes

- **`data-size`, `data-type`, and `data-position` are emitted on both the root
  and each item.** The root copy documents the resolved group defaults; the item
  copy lets the radio recipe style `.tk-radio-item` without an ancestor selector
  and allows per-item `position` overrides.
- **`data-invalid` is Spar-owned, root-only.** Spar emits it on the radiogroup
  root, resolving from its own `isInvalid` ↔ Field context chain. The wrapper
  forwards its `invalid` prop to Spar as `isInvalid` and does not call
  `useOptionalFieldContext` itself — Field resolution stays a single source of
  truth inside Spar. Per-item invalid styling is driven by the recipe's ancestor
  selector (`.tk-radio[data-invalid] .tk-radio-item ...`), so the wrapper does
  not mirror `data-invalid` onto items either. Per-item invalid is not a real
  concept (the wrapper's `invalid` is group-scoped).
- **`data-spread` lives on the root only.** It is a group layout hook. Items do
  not carry it because CSS can stretch direct `.tk-radio-item` children from the
  root selector.
- **Checked/unchecked state stays Spar-owned.** `Radio.Item` exposes Spar's
  `data-state="checked" | "unchecked"`; the wrapper recipe consumes that state
  for the indicator fill instead of mirroring selection in React.
