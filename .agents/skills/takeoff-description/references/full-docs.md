# Description

`Description` lists label/value pairs on detail pages — booking details, contact
information, flight data. It is a standalone component (no upstream Spar
primitive) that renders a semantic description list — a `<dl>` with one `<div>`
per pair holding a `<dt>` and its `<dd>` — and lays everything out in CSS: there
is no state or keyboard handling.

## Usage

```tsx
import { Description } from '@takeoff-ui/react-spar';
```

```tsx
<Description>
  <Description.Item>
    <Description.Label />
    <Description.Value />
  </Description.Item>
</Description>
```

To render from data, map an array to `Description.Item`s. A heading or actions
above the list are page content: put them next to it, and point the list at the
heading with `aria-labelledby` when it helps.

## Playground

```tsx
const details = [
  { label: 'Passenger', value: 'Ayşe Yılmaz' },
  { label: 'Flight', value: 'TK 1923' },
  { label: 'Route', value: 'Istanbul (IST) – London (LHR)' },
  { label: 'Departure', value: '10 May 2025, 10:40' },
  { label: 'Seat', value: '14A' },
  { label: 'Cabin', value: 'Business' },
];

function PlaygroundDemo() {
  return (
    <Description type="aligned" columns={2} aria-label="Booking details">
      {details.map(detail => (
        <Description.Item key={detail.label}>
          <Description.Label>{detail.label}</Description.Label>
          <Description.Value>{detail.value}</Description.Value>
        </Description.Item>
      ))}
    </Description>
  );
}

render(<PlaygroundDemo />);
```

## Type

`unaligned` (the default) puts every value right after its label. `aligned`
gives the labels of a column one shared width, so the values start on one line.

```tsx
function TypeDemo() {
  return (
    <div className="grid w-full gap-8 sm:grid-cols-2">
      {['unaligned', 'aligned'].map(type => (
        <div key={type}>
          <p className="mb-2 text-sm font-semibold">{type}</p>
          <Description type={type} aria-label={type + ' contact details'}>
            <Description.Item>
              <Description.Label>Name</Description.Label>
              <Description.Value>Ayşe Yılmaz</Description.Value>
            </Description.Item>
            <Description.Item>
              <Description.Label>Email address</Description.Label>
              <Description.Value>ayse@example.com</Description.Value>
            </Description.Item>
            <Description.Item>
              <Description.Label>Phone</Description.Label>
              <Description.Value>+90 212 463 63 63</Description.Value>
            </Description.Item>
          </Description>
        </div>
      ))}
    </div>
  );
}

render(<TypeDemo />);
```

## Columns

`columns` (1 to 4) flows the items into a grid, row by row, that fills the
available width. Once the list is narrower than 32rem every item takes the whole
row, so a four-column list still reads on a phone or in a narrow card.

```tsx
const fields = [
  'Flight',
  'Aircraft',
  'Gate',
  'Terminal',
  'Boarding',
  'Status',
  'Baggage belt',
  'Duration',
];
const values = [
  'TK 1923',
  'Airbus A321neo',
  'F4',
  '1',
  '10:05',
  'On time',
  '7',
  '3h 55m',
];

function ColumnsDemo() {
  return (
    <div className="grid w-full gap-8">
      {[1, 2, 3, 4].map(columns => (
        <div key={columns}>
          <p className="mb-2 text-sm font-semibold">
            {'columns={' + columns + '}'}
          </p>
          <Description
            columns={columns}
            aria-label={columns + ' column flight details'}
          >
            {fields.slice(0, columns * 2).map((field, index) => (
              <Description.Item key={field}>
                <Description.Label>{field}</Description.Label>
                <Description.Value>{values[index]}</Description.Value>
              </Description.Item>
            ))}
          </Description>
        </div>
      ))}
    </div>
  );
}

render(<ColumnsDemo />);
```

## Orientation

`orientation="vertical"` stacks each value under its label, which suits long
values such as addresses. Set it on the root for every item, or on a single
`Description.Item`.

```tsx
function OrientationDemo() {
  return (
    <Description
      orientation="vertical"
      columns={3}
      aria-label="Delivery address"
    >
      <Description.Item>
        <Description.Label>Recipient</Description.Label>
        <Description.Value>Ayşe Yılmaz</Description.Value>
      </Description.Item>
      <Description.Item>
        <Description.Label>Address</Description.Label>
        <Description.Value>
          Yeşilköy Mah. Havaalanı Cad. No: 3, Bakırköy
        </Description.Value>
      </Description.Item>
      <Description.Item>
        <Description.Label>City</Description.Label>
        <Description.Value>Istanbul</Description.Value>
      </Description.Item>
    </Description>
  );
}

render(<OrientationDemo />);
```

## Icon

Pass `icon` to a label to show a leading icon. It is decorative and hidden from
assistive technology; in a vertical item the value lines up with the label text.

```tsx
function IconDemo() {
  return (
    <Description type="aligned" columns={2} aria-label="Trip summary">
      <Description.Item>
        <Description.Label icon={<PersonIconOutlinedRounded />}>
          Passenger
        </Description.Label>
        <Description.Value>Ayşe Yılmaz</Description.Value>
      </Description.Item>
      <Description.Item>
        <Description.Label icon={<AirplaneIconOutlinedRounded />}>
          Flight
        </Description.Label>
        <Description.Value>TK 1923</Description.Value>
      </Description.Item>
      <Description.Item>
        <Description.Label icon={<MailIconOutlinedRounded />}>
          Email
        </Description.Label>
        <Description.Value>ayse@example.com</Description.Value>
      </Description.Item>
      <Description.Item>
        <Description.Label icon={<CalendarIconOutlinedRounded />}>
          Date
        </Description.Label>
        <Description.Value>10 May 2025</Description.Value>
      </Description.Item>
      <Description.Item orientation="vertical">
        <Description.Label icon={<LocationOnIconOutlinedRounded />}>
          Pick-up
        </Description.Label>
        <Description.Value>
          Istanbul Airport, arrivals hall, meeting point 4
        </Description.Value>
      </Description.Item>
    </Description>
  );
}

render(<IconDemo />);
```

## Custom content

A value renders any children — a link, a badge, or a copy button. `separator`
changes the text after each label; an empty string removes it.

```tsx
function CustomContentDemo() {
  return (
    <Description type="aligned" separator="" aria-label="Reservation">
      <Description.Item>
        <Description.Label icon={<TicketIconOutlinedRounded />}>
          PNR
        </Description.Label>
        <Description.Value>
          <span className="inline-flex items-center gap-1">
            <strong>X7K2QP</strong>
            <Button
              size="small"
              appearance="text"
              rounded
              startContent={<CopyIconOutlinedRounded />}
              aria-label="Copy PNR"
              onClick={() => navigator.clipboard?.writeText('X7K2QP')}
            />
          </span>
        </Description.Value>
      </Description.Item>
      <Description.Item>
        <Description.Label icon={<MailIconOutlinedRounded />}>
          Contact
        </Description.Label>
        <Description.Value>
          <a href="mailto:ayse@example.com">ayse@example.com</a>
        </Description.Value>
      </Description.Item>
    </Description>
  );
}

render(<CustomContentDemo />);
```

## Accessibility

- The list is a native `<dl>`: assistive technology announces each `<dt>` with
  its `<dd>`, so the visible colon and the icon are `aria-hidden`.
- Give the list a name with `aria-label` or `aria-labelledby` when the page has
  more than one.
- Put the meaning in the label text, not in the icon alone.

## API Reference

### Description {#description}

#### Props {#description-props}

| Name        | Type                                                         | Default      | Description                                                                                |
| ----------- | ------------------------------------------------------------ | ------------ | ------------------------------------------------------------------------------------------ |
| children    | `React.ReactNode`                                            | -            | `Description.Item` elements, laid out row by row.                                          |
| type        | `DescriptionType`                                            | 'unaligned'  | Body layout: `aligned` values share one start line, `unaligned` values follow their label. |
| columns     | `DescriptionColumns`                                         | 1            | Number of columns. Above 1, items take the whole row once the list is narrower than 32rem. |
| orientation | `DescriptionOrientation`                                     | 'horizontal' | Default item axis; `Description.Item` can override it.                                     |
| separator   | `string`                                                     | ':'          | Text rendered after every label. An empty string renders no separator.                     |
| classNames  | `Partial<Record<"root", string>>`                            | -            | Per-slot class name overrides.                                                             |
| slotProps   | `Partial<Record<"root", React.HTMLAttributes<HTMLElement>>>` | -            | Per-slot HTML attribute overrides.                                                         |
| className   | `string`                                                     | -            | Appends custom classes to the root slot of this part.                                      |

#### Data attributes {#description-data-attributes}

| Attribute        | Applied when | Purpose                                                                                            |
| ---------------- | ------------ | -------------------------------------------------------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot.                                              |
| data-type        | Always       | Reflects the resolved `type` prop (`unaligned` \| `aligned`).                                      |
| data-columns     | Always       | Reflects the resolved `columns` prop (`1` – `4`); the recipe builds the grid tracks from it.       |
| data-orientation | Always       | Reflects the resolved `orientation` prop (`horizontal` \| `vertical`), the default for every item. |

### Description.Item {#description-item}

#### Props {#description-item-props}

| Name        | Type                                                         | Default      | Description                                                  |
| ----------- | ------------------------------------------------------------ | ------------ | ------------------------------------------------------------ |
| children    | `React.ReactNode`                                            | -            | One `Description.Label` followed by one `Description.Value`. |
| orientation | `DescriptionOrientation`                                     | 'horizontal' | Item axis. Defaults to the root's `orientation`.             |
| classNames  | `Partial<Record<"root", string>>`                            | -            | Per-slot class name overrides.                               |
| slotProps   | `Partial<Record<"root", React.HTMLAttributes<HTMLElement>>>` | -            | Per-slot HTML attribute overrides.                           |
| className   | `string`                                                     | -            | Appends custom classes to the root slot of this part.        |

#### Data attributes {#description-item-data-attributes}

| Attribute        | Applied when | Purpose                                                                  |
| ---------------- | ------------ | ------------------------------------------------------------------------ |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot.                    |
| data-orientation | Always       | The item’s resolved orientation: its own `orientation`, else the root’s. |

### Description.Label {#description-label}

#### Props {#description-label-props}

| Name       | Type                                                                       | Default | Description                                                                              |
| ---------- | -------------------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------- |
| children   | `React.ReactNode`                                                          | -       | Label text, rendered in a `<dt>`.                                                        |
| icon       | `React.ReactNode`                                                          | -       | Leading icon, rendered before the label text inside a decorative, `aria-hidden` wrapper. |
| classNames | `Partial<Record<DescriptionLabelSlot, string>>`                            | -       | Per-slot class name overrides.                                                           |
| slotProps  | `Partial<Record<DescriptionLabelSlot, React.HTMLAttributes<HTMLElement>>>` | -       | Per-slot HTML attribute overrides.                                                       |
| className  | `string`                                                                   | -       | Appends custom classes to the root slot of this part.                                    |

#### Data attributes {#description-label-data-attributes}

| Attribute             | Applied when             | Purpose                                                  |
| --------------------- | ------------------------ | -------------------------------------------------------- |
| data-slot="root"      | Always                   | Stable selector for wrapper styling on the root slot.    |
| data-slot="icon"      | `icon` is set            | The `aria-hidden` wrapper of the leading icon.           |
| data-slot="separator" | `separator` is not empty | The `aria-hidden` text after the label (`:` by default). |

### Description.Value {#description-value}

#### Data attributes {#description-value-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### Type Definitions {#description-type-definitions}

| Name                   | Definition                        |
| ---------------------- | --------------------------------- |
| DescriptionType        | `'aligned' \| 'unaligned'`        |
| DescriptionColumns     | `1 \| 2 \| 3 \| 4`                |
| DescriptionOrientation | `'horizontal' \| 'vertical'`      |
| DescriptionLabelSlot   | `'root' \| 'icon' \| 'separator'` |

## When to use

Detail pages that list label/value pairs — booking or order details, contact
information, flight data, profile fields. Not this — use `takeoff-table` for
many records with the same fields, and form controls when the values are
editable.
