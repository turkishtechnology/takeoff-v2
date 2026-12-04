---
name: takeoff-meter-group
description:
  Use the MeterGroup component from @takeoff-ui/react-spar to show several
  values as coloured segments of one bar, with a legend or value cards beside
  it, horizontal or vertical, in three rail sizes. Use whenever building,
  importing, styling, or fixing a meter group, segmented / stacked progress bar,
  storage or capacity breakdown, usage by category, or a colour legend in a
  Takeoff / Spar React app.
---

# MeterGroup — @takeoff-ui/react-spar

Use `MeterGroup` to show the parts of one whole on a single rail. It is a
standalone Takeoff component rather than a Spar primitive: display only, with no
state and no keyboard behavior. Each segment is a `role="meter"`.

**When to use:** Several parts of one whole side by side — storage by type,
seats by cabin, budget by category — with a legend or value cards. Not this —
use `takeoff-progress` for one value or a task in progress.

## Quick start

```tsx
import { MeterGroup } from '@takeoff-ui/react-spar';

<MeterGroup
  aria-label="Storage"
  value={[
    { label: 'Apps', value: 16 },
    { label: 'Messages', value: 8 },
    { label: 'Media', value: 24 },
  ]}
/>;
```

Without children the root renders the legend above the rail (to the right of a
vertical rail).

## Anatomy

```tsx
<MeterGroup value={items}>
  <MeterGroup.Legend /> {/* or <MeterGroup.Cards /> */}
  <MeterGroup.Rail />
</MeterGroup>
```

Parts render in source order: put the legend or cards after the rail to show
them below it (or to its right when vertical). There is no `flip` prop.

## Common patterns

```tsx
// Value cards with a status icon per item; the slot colours the icon.
<MeterGroup value={[{ label: 'Engines', value: 10, icon: <FlashIconFilledRounded /> }]}>
  <MeterGroup.Cards />
  <MeterGroup.Rail />
</MeterGroup>

// Vertical: give the root a height, the rail stretches to it.
<MeterGroup value={items} orientation="vertical" style={{ height: 320 }} />

// Thicker rail, rail only.
<MeterGroup value={items} size="large">
  <MeterGroup.Rail />
</MeterGroup>

// A legend on its own (e.g. next to a chart) — a readable list.
<MeterGroup.Legend orientation="vertical">
  <MeterGroup.LegendItem color="info" marker="square">Revenue</MeterGroup.LegendItem>
  <MeterGroup.LegendItem color="success" marker="line">Target</MeterGroup.LegendItem>
</MeterGroup.Legend>

// Turkish percent order.
<MeterGroup value={items} labels={{ legendItem: '{label} (%{percent})', valueText: '%{percent}' }} />
```

## Key props

| Prop          | Part                   | Type                                                                            | Default             | Notes                                                                                                         |
| ------------- | ---------------------- | ------------------------------------------------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------- |
| `value`       | `MeterGroup`           | `{ label: string; value: number; color?: MeterGroupColor; icon?: ReactNode }[]` | `[]`                | Rail order. `label` names each meter. Negative / non-finite values count as 0.                                |
| `max`         | `MeterGroup`           | `number`                                                                        | `100`               | Fills the whole rail. Segments past `max` are cut.                                                            |
| `orientation` | `MeterGroup`, `Legend` | `'horizontal' \| 'vertical'`                                                    | `'horizontal'`      | The legend follows the root unless set.                                                                       |
| `size`        | `MeterGroup`           | `'small' \| 'base' \| 'large'`                                                  | `'base'`            | Rail 4 / 6 / 8px.                                                                                             |
| `labels`      | `MeterGroup`           | `Partial<{ legendItem; valueText; cardUnit }>`                                  | see notes           | `'{label} ({percent}%)'`, `'{percent}%'`, `'%'`. Templates take `{label}` `{value}` `{percent}`.              |
| `color`       | `LegendItem`, item     | `'info' \| 'success' \| 'danger' \| 'warning' \| 'purple' \| 'dark'`            | by index            | Items without one cycle through the list in this order.                                                       |
| `marker`      | `Legend`, `LegendItem` | `'circle' \| 'square' \| 'line'`                                                | `'circle'`          | On `Legend`, applies to the default items.                                                                    |
| `icon`        | `LegendItem`, item     | `ReactNode`                                                                     | —                   | Legend: replaces the marker. Item: the card's status icon (e.g. a `Sign`).                                    |
| `as`          | every part             | `ElementType`                                                                   | `div` / `ul` / `li` | Root, Rail, Cards `div`; Legend `ul`; LegendItem `li`.                                                        |
| `classNames`  | every part             | per-slot class map                                                              | —                   | Slots: `segment` (Rail), `marker` (LegendItem), `card` `cardLabel` `cardValue` `cardUnit` `cardIcon` (Cards). |
| `slotProps`   | every part             | per-slot attribute map                                                          | —                   | Same slots as `classNames`.                                                                                   |

## Accessibility

- The root is `role="group"`, named by `aria-label` (default `Meter group`) or
  `aria-labelledby` — name it after what it measures.
- Each segment is `role="meter"` with the item `label` as its name and
  `aria-valuetext` from `labels.valueText`.
- Inside a group the legend and cards are `aria-hidden` (the meters say the
  same); a standalone legend is a normal list.

Read `references/full-docs.md` for all props, examples, slots, data attributes,
and type definitions.

## Source

- Docs: `apps/docs/docs/components/meter-group.mdx`
- Component: `packages/react-spar/src/components/meter-group/`
