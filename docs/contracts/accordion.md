# Accordion contract

General rules:
[Component Authoring Contract](../component-authoring-contract.md).
Data-attribute rules:
[Data Attribute Vocabulary](../../packages/react-spar/docs/data-attribute-vocabulary.md).

## Data attributes

- **`data-type` lives on `AccordionItem`, not on the root.** Spar's
  `<Accordion>` root already emits its own `data-type="multiple"|"single"` for
  behavior mode. Adding takeoff-spar's visual `data-type="grouped"|"divided"` to
  the same element would shadow Spar's attribute and confuse CSS that relies on
  either vocabulary. Style accordion visual types via
  `.tk-accordion-item[data-type="grouped"]` /
  `.tk-accordion-item[data-type="divided"]`.
- **`data-mode` and `data-size` are emitted on both the root and the item.**
  Both elements receive the same value (cascade through context). The root copy
  is the global cascade anchor; the item copy gives CSS recipes a
  higher-specificity per-item selector without requiring an ancestor lookup
  (`.tk-accordion-item[data-mode="compact"][data-size="large"] { ... }`). This
  duplication is intentional, not a redundancy bug.
- **Open/closed state is owned by Spar.** `Accordion.Item` and
  `Accordion.Content` expose Spar's `data-state="open"` / `data-state="closed"`
  when they render. Do not mirror the same state with wrapper-owned attributes
  or local value matching — see rule 7 in the
  [Rules section](../../packages/react-spar/docs/data-attribute-vocabulary.md#rules).
- **`data-arrow-position` and `data-hide-arrows` live on the root.** They
  describe layout intent for the whole accordion and cascade naturally to every
  trigger via descendant selectors.
