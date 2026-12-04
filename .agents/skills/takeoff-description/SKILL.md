---
name: takeoff-description
description:
  Use the Description component from @takeoff-ui/react-spar to list read-only
  label/value pairs on detail pages, with aligned or unaligned values, one to
  four columns, stacked items and leading icons. Use whenever building,
  importing, styling, or fixing a description list, key/value list, details
  panel, summary of booking/order/profile fields, or `<dl>` in a Takeoff / Spar
  React app.
---

# Description — @takeoff-ui/react-spar

Use `Description` to show label/value pairs. It is a standalone Takeoff
component rather than a Spar primitive: a semantic `<dl>` with one `<div>` per
pair holding a `<dt>` and its `<dd>`, laid out entirely in CSS. It has no state
and no keyboard behavior.

**When to use:** Detail pages that list label/value pairs — booking or order
details, contact information, flight data, profile fields. Not this — use
`takeoff-table` for many records with the same fields, and form controls when
the values are editable.

## Quick start

```tsx
import { Description } from '@takeoff-ui/react-spar';

<Description type="aligned" columns={2} aria-label="Booking details">
  <Description.Item>
    <Description.Label>Flight</Description.Label>
    <Description.Value>TK 1923</Description.Value>
  </Description.Item>
  <Description.Item>
    <Description.Label>Seat</Description.Label>
    <Description.Value>14A</Description.Value>
  </Description.Item>
</Description>;
```

## Anatomy

```tsx
<Description>
  <Description.Item>
    <Description.Label />
    <Description.Value />
  </Description.Item>
</Description>
```

The colon after each label (`separator` slot) and the leading icon (`icon` slot)
are internal, `aria-hidden` slots of `Description.Label`.

## Common patterns

```tsx
// From data: map an array to items.
<Description columns={3}>
  {fields.map(field => (
    <Description.Item key={field.label}>
      <Description.Label>{field.label}</Description.Label>
      <Description.Value>{field.value}</Description.Value>
    </Description.Item>
  ))}
</Description>

// Values on one start line, labels sharing the widest label's width.
<Description type="aligned">…</Description>

// Value under its label — for every item, or one long value.
<Description orientation="vertical">…</Description>
<Description.Item orientation="vertical">…</Description.Item>

// Leading icon.
<Description.Label icon={<PersonIconOutlinedRounded />}>Passenger</Description.Label>

// No colon, or a different one.
<Description separator="">…</Description>

// A value with a copy button.
<Description.Value>
  X7K2QP <Button size="small" appearance="text" rounded startContent={<CopyIconOutlinedRounded />} aria-label="Copy PNR" />
</Description.Value>
```

## Key props

| Prop          | Part                              | Type                            | Default                    | Notes                                                                      |
| ------------- | --------------------------------- | ------------------------------- | -------------------------- | -------------------------------------------------------------------------- |
| `type`        | `Description`                     | `'unaligned' \| 'aligned'`      | `'unaligned'`              | `aligned` gives each column's labels one width so values line up.          |
| `columns`     | `Description`                     | `1 \| 2 \| 3 \| 4`              | `1`                        | Items flow row by row; below 32rem of list width every item takes the row. |
| `orientation` | `Description`, `Description.Item` | `'horizontal' \| 'vertical'`    | `'horizontal'`             | `vertical` stacks the value under the label; an item overrides the root.   |
| `separator`   | `Description`                     | `string`                        | `':'`                      | Text after every label; `''` removes it.                                   |
| `icon`        | `Description.Label`               | `ReactNode`                     | —                          | Decorative leading icon.                                                   |
| `as`          | every part                        | `ElementType`                   | `dl` / `div` / `dt` / `dd` | Override the parts' `as` together with the root's to keep valid markup.    |
| `classNames`  | every part                        | `Partial<Record<Slot, string>>` | —                          | Label slots: `root`, `icon`, `separator`.                                  |
| `slotProps`   | every part                        | `SlotPropsMap<Slot>`            | —                          | Per-slot HTML attributes and styles.                                       |

There is no title, extra/actions area, border, size or item span: put a heading
and actions next to the list as page content.

## Accessibility

- The `<dl>` pairs each `<dt>` with its `<dd>`; the colon and the icon are
  `aria-hidden`.
- Name the list with `aria-label` / `aria-labelledby` when a page has several.
- Put the meaning in the label text, not in the icon alone.

Read `references/full-docs.md` for all props, examples, slots, data attributes,
and type definitions.

## Source

- Docs: `apps/docs/docs/components/description.mdx`
- Component: `packages/react-spar/src/components/description/`
