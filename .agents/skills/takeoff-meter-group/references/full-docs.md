# MeterGroup

`MeterGroup` shows several values as coloured segments of one rail, with a
legend or value cards beside it. Use [Progress](/docs/components/progress) for a
single value. It is display only: no state, no keyboard handling.

## Usage

```tsx
import { MeterGroup } from '@takeoff-ui/react-spar';
```

```tsx
<MeterGroup value={items}>
  <MeterGroup.Legend />
  <MeterGroup.Rail />
</MeterGroup>
```

`value` is an array of `{ label, value, color?, icon? }`. Each segment takes
`value / max` of the rail (`max` defaults to `100`), and segments past `max` are
cut so the rail never overflows. Without children, the root renders the legend
above the rail.

## Playground

```tsx
function PlaygroundDemo() {
  const storage = [
    { label: 'Apps', value: 16 },
    { label: 'Messages', value: 8 },
    { label: 'Media', value: 24 },
    { label: 'System', value: 10 },
  ];

  return (
    <div style={{ width: '100%', maxWidth: 640 }}>
      <MeterGroup value={storage} aria-label="Storage" />
    </div>
  );
}

render(<PlaygroundDemo />);
```

## Legend placement

Parts render in the order you write them: put `MeterGroup.Legend` before the
rail to show it above, after the rail to show it below.

```tsx
const storage = [
  { label: 'Apps', value: 16 },
  { label: 'Messages', value: 8 },
  { label: 'Media', value: 24 },
  { label: 'System', value: 10 },
];

function PlacementDemo() {
  return (
    <div className="flex w-full flex-col gap-8" style={{ maxWidth: 640 }}>
      <MeterGroup value={storage} aria-label="Storage, legend above">
        <MeterGroup.Legend />
        <MeterGroup.Rail />
      </MeterGroup>
      <MeterGroup value={storage} aria-label="Storage, legend below">
        <MeterGroup.Rail />
        <MeterGroup.Legend />
      </MeterGroup>
    </div>
  );
}

render(<PlacementDemo />);
```

## Value cards

`MeterGroup.Cards` shows one card per item: the label, the percentage and the
item's `icon`. The icon slot has no box of its own. It takes any node and gives
it the item colour, so a plain icon or a status box fits.

```tsx
const icon = <FlashIconFilledRounded style={{ width: 20, height: 20 }} />;
const energy = [
  { label: 'Engines', value: 10, icon },
  { label: 'Cabin', value: 10, icon },
  { label: 'Galley', value: 10, icon },
  { label: 'Lighting', value: 10, icon },
];

function CardsDemo() {
  return (
    <div className="flex w-full flex-col gap-8" style={{ maxWidth: 640 }}>
      <MeterGroup value={energy} aria-label="Energy use">
        <MeterGroup.Cards />
        <MeterGroup.Rail />
      </MeterGroup>
      <MeterGroup value={energy} aria-label="Energy use, cards below">
        <MeterGroup.Rail />
        <MeterGroup.Cards />
      </MeterGroup>
    </div>
  );
}

render(<CardsDemo />);
```

## Vertical

`orientation="vertical"` turns the rail upright and lays the parts out in a row;
without children the legend sits to the right of the rail. Give the root a
height: the rail stretches to it.

```tsx
const icon = <FlashIconFilledRounded style={{ width: 20, height: 20 }} />;
const energy = [
  { label: 'Engines', value: 10, icon },
  { label: 'Cabin', value: 10, icon },
  { label: 'Galley', value: 10, icon },
  { label: 'Lighting', value: 10, icon },
];

function VerticalDemo() {
  return (
    <div className="flex w-full flex-wrap items-start gap-12">
      <MeterGroup
        value={energy}
        orientation="vertical"
        aria-label="Energy, legend"
        style={{ height: 320 }}
      />
      <MeterGroup
        value={energy}
        orientation="vertical"
        aria-label="Energy, cards"
        style={{ height: 320 }}
      >
        <MeterGroup.Rail />
        <MeterGroup.Cards />
      </MeterGroup>
    </div>
  );
}

render(<VerticalDemo />);
```

## Sizes and colours

`size` sets the rail thickness: `small` 4px, `base` 6px, `large` 8px. Items
without a `color` take the next one of `info`, `success`, `danger`, `warning`,
`purple` and `dark`.

```tsx
const seats = [
  { label: 'Business', value: 10 },
  { label: 'Comfort', value: 10 },
  { label: 'Economy', value: 10 },
  { label: 'Crew', value: 10 },
  { label: 'Blocked', value: 10 },
  { label: 'Infant', value: 10 },
];

function SizesDemo() {
  return (
    <div className="flex w-full flex-col gap-6" style={{ maxWidth: 640 }}>
      {['small', 'base', 'large'].map(size => (
        <MeterGroup
          key={size}
          value={seats}
          size={size}
          aria-label={'Seats, ' + size}
        >
          <MeterGroup.Rail />
        </MeterGroup>
      ))}
    </div>
  );
}

render(<SizesDemo />);
```

## Legend

`MeterGroup.LegendItem` draws a `circle` (the default), `square` or `line`
marker, or an `icon` in its place. The legend also works outside a `MeterGroup`,
for example next to a chart: give it `LegendItem` children. On its own it is a
readable list.

```tsx
function LegendDemo() {
  return (
    <div className="flex w-full flex-col gap-6">
      <MeterGroup.Legend>
        <MeterGroup.LegendItem color="info" marker="square">
          Square
        </MeterGroup.LegendItem>
        <MeterGroup.LegendItem color="success" marker="line">
          Line
        </MeterGroup.LegendItem>
        <MeterGroup.LegendItem color="danger">Circle</MeterGroup.LegendItem>
        <MeterGroup.LegendItem
          color="warning"
          icon={<FlashIconFilledRounded />}
        >
          Icon
        </MeterGroup.LegendItem>
      </MeterGroup.Legend>
      <MeterGroup.Legend orientation="vertical">
        <MeterGroup.LegendItem color="purple">Purple</MeterGroup.LegendItem>
        <MeterGroup.LegendItem color="dark">Dark</MeterGroup.LegendItem>
      </MeterGroup.Legend>
    </div>
  );
}

render(<LegendDemo />);
```

## Labels

`labels` sets the legend text, the segment value text and the card unit. The
templates take `{label}`, `{value}` and `{percent}`, so a translation can put
the percent sign first.

```tsx
function LabelsDemo() {
  return (
    <div style={{ width: '100%', maxWidth: 640 }}>
      <MeterGroup
        aria-label="Depolama"
        labels={{ legendItem: '{label} (%{percent})', valueText: '%{percent}' }}
        value={[
          { label: 'Uygulamalar', value: 16 },
          { label: 'Mesajlar', value: 8 },
          { label: 'Medya', value: 24 },
        ]}
      />
    </div>
  );
}

render(<LabelsDemo />);
```

## Accessibility

- The root is a `role="group"` named by `aria-label` (default `Meter group`) or
  `aria-labelledby`. Name it after what it measures.
- Each segment is a `role="meter"` named by its `label`, with `aria-valuenow`,
  `aria-valuemin`, `aria-valuemax` and an `aria-valuetext` such as `16%`.
- Inside a `MeterGroup`, the legend and the cards repeat what the meters already
  say, so they are hidden from assistive technology. A legend on its own is a
  normal list.

## API Reference

### MeterGroup {#meter-group}

#### Props {#meter-group-props}

| Name        | Type                                                         | Default      | Description                                                                                                                                                                           |
| ----------- | ------------------------------------------------------------ | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| children    | `React.ReactNode`                                            | -            | `MeterGroup.Rail` with `MeterGroup.Legend` or `MeterGroup.Cards` before or after it. When omitted, renders `MeterGroup.Legend` then `MeterGroup.Rail` (the rail first when vertical). |
| value       | `MeterGroupItem[]`                                           | -            | The values, in rail order.                                                                                                                                                            |
| max         | `number`                                                     | 100          | Amount that fills the whole rail. Non-finite values and values at or below `0` fall back to `100`.                                                                                    |
| orientation | `MeterGroupOrientation`                                      | 'horizontal' | Axis of the rail. A vertical group lays its parts out in a row, so give the root a height.                                                                                            |
| size        | `MeterGroupSize`                                             | 'base'       | Rail thickness: `small` 4px, `base` 6px, `large` 8px.                                                                                                                                 |
| labels      | `Partial<MeterGroupLabels>`                                  | -            | Per-key overrides of the user-facing strings, merged over provider `defaultProps.labels`.                                                                                             |
| classNames  | `Partial<Record<"root", string>>`                            | -            | Per-slot class name overrides.                                                                                                                                                        |
| slotProps   | `Partial<Record<"root", React.HTMLAttributes<HTMLElement>>>` | -            | Per-slot HTML attribute overrides.                                                                                                                                                    |
| className   | `string`                                                     | -            | Appends custom classes to the root slot of this part.                                                                                                                                 |

#### Data attributes {#meter-group-data-attributes}

| Attribute        | Applied when | Purpose                                                                |
| ---------------- | ------------ | ---------------------------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot.                  |
| data-orientation | Always       | Reflects the resolved `orientation` prop (`horizontal` \| `vertical`). |
| data-size        | Always       | Reflects the resolved `size` prop (`small` \| `base` \| `large`).      |

### MeterGroup.Rail {#meter-group-rail}

#### Data attributes {#meter-group-rail-data-attributes}

| Attribute           | Applied when | Purpose                                                                                                |
| ------------------- | ------------ | ------------------------------------------------------------------------------------------------------ |
| data-slot="root"    | Always       | Stable selector for wrapper styling on the root slot.                                                  |
| data-slot="segment" | Always       | Stable selector for the internal `segment` slot.                                                       |
| data-variant        | Always       | On each segment: the item colour (`info` \| `success` \| `danger` \| `warning` \| `purple` \| `dark`). |

### MeterGroup.Legend {#meter-group-legend}

#### Props {#meter-group-legend-props}

| Name        | Type                                                         | Default  | Description                                                                                          |
| ----------- | ------------------------------------------------------------ | -------- | ---------------------------------------------------------------------------------------------------- |
| children    | `React.ReactNode`                                            | -        | `MeterGroup.LegendItem`s. When omitted inside a `MeterGroup`, renders one item per value.            |
| orientation | `MeterGroupOrientation`                                      | -        | Layout of the items. Defaults to the root's `orientation`, or `'horizontal'` outside a `MeterGroup`. |
| marker      | `MeterGroupLegendMarker`                                     | 'circle' | Marker of the default items (the ones rendered from the root's `value`).                             |
| classNames  | `Partial<Record<"root", string>>`                            | -        | Per-slot class name overrides.                                                                       |
| slotProps   | `Partial<Record<"root", React.HTMLAttributes<HTMLElement>>>` | -        | Per-slot HTML attribute overrides.                                                                   |
| className   | `string`                                                     | -        | Appends custom classes to the root slot of this part.                                                |

#### Data attributes {#meter-group-legend-data-attributes}

| Attribute        | Applied when | Purpose                                                |
| ---------------- | ------------ | ------------------------------------------------------ |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot.  |
| data-orientation | Always       | The resolved item layout (`horizontal` \| `vertical`). |

### MeterGroup.LegendItem {#meter-group-legend-item}

#### Props {#meter-group-legend-item-props}

| Name       | Type                                                                           | Default  | Description                                                   |
| ---------- | ------------------------------------------------------------------------------ | -------- | ------------------------------------------------------------- |
| children   | `React.ReactNode`                                                              | -        | Label text.                                                   |
| color      | `MeterGroupColor`                                                              | 'info'   | Marker colour.                                                |
| marker     | `MeterGroupLegendMarker`                                                       | 'circle' | Marker shape.                                                 |
| icon       | `React.ReactNode`                                                              | -        | Icon drawn instead of the marker shape, in the marker colour. |
| classNames | `Partial<Record<MeterGroupLegendItemSlot, string>>`                            | -        | Per-slot class name overrides.                                |
| slotProps  | `Partial<Record<MeterGroupLegendItemSlot, React.HTMLAttributes<HTMLElement>>>` | -        | Per-slot HTML attribute overrides.                            |
| className  | `string`                                                                       | -        | Appends custom classes to the root slot of this part.         |

#### Data attributes {#meter-group-legend-item-data-attributes}

| Attribute          | Applied when | Purpose                                                                                             |
| ------------------ | ------------ | --------------------------------------------------------------------------------------------------- |
| data-slot="root"   | Always       | Stable selector for wrapper styling on the root slot.                                               |
| data-slot="marker" | Always       | Stable selector for the internal `marker` slot.                                                     |
| data-variant       | Always       | On each item: the item colour (`info` \| `success` \| `danger` \| `warning` \| `purple` \| `dark`). |
| data-marker        | Always       | The marker drawn (`circle` \| `square` \| `line`, or `icon` when an `icon` is given).               |

### MeterGroup.Cards {#meter-group-cards}

#### Data attributes {#meter-group-cards-data-attributes}

| Attribute              | Applied when | Purpose                                                                                             |
| ---------------------- | ------------ | --------------------------------------------------------------------------------------------------- |
| data-slot="root"       | Always       | Stable selector for wrapper styling on the root slot.                                               |
| data-slot="card"       | Always       | Stable selector for the internal `card` slot.                                                       |
| data-variant           | Always       | On each card: the item colour (`info` \| `success` \| `danger` \| `warning` \| `purple` \| `dark`). |
| data-slot="card-label" | Always       | Stable selector for the internal `card-label` slot.                                                 |
| data-slot="card-value" | Always       | Stable selector for the internal `card-value` slot.                                                 |
| data-slot="card-unit"  | Always       | Stable selector for the internal `card-unit` slot.                                                  |
| data-slot="card-icon"  | Always       | Stable selector for the internal `card-icon` slot.                                                  |

### Type Definitions {#meter-group-type-definitions}

| Name                     | Definition                                                                    |
| ------------------------ | ----------------------------------------------------------------------------- |
| MeterGroupItem           | `{ label: string; value: number; color?: MeterGroupColor; icon?: ReactNode }` |
| MeterGroupOrientation    | `'horizontal' \| 'vertical'`                                                  |
| MeterGroupSize           | `'small' \| 'base' \| 'large'`                                                |
| MeterGroupLabels         | `{ legendItem: string; valueText: string; cardUnit: string }`                 |
| MeterGroupRailSlot       | `'root' \| 'segment'`                                                         |
| MeterGroupLegendMarker   | `'circle' \| 'square' \| 'line'`                                              |
| MeterGroupColor          | `'info' \| 'success' \| 'danger' \| 'warning' \| 'purple' \| 'dark'`          |
| MeterGroupLegendItemSlot | `'root' \| 'marker'`                                                          |
| MeterGroupCardsSlot      | `'root' \| 'card' \| 'cardLabel' \| 'cardValue' \| 'cardUnit' \| 'cardIcon'`  |

## When to use

Several parts of one whole side by side — storage by type, seats by cabin,
budget by category — with a legend or value cards. Not this — use
`takeoff-progress` for one value or a task in progress.
