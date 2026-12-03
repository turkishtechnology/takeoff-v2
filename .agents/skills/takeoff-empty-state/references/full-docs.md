# EmptyState

`EmptyState` is the block shown where content is missing — a search with no
results, a list with nothing in it yet. It is pure markup with no state or
keyboard handling: a centred column with an illustration, a title, a description
and actions.

## Usage

```tsx
import { EmptyState } from '@takeoff-ui/react-spar';
```

```tsx
<EmptyState>
  <EmptyState.Icon />
  <EmptyState.Title />
  <EmptyState.Description />
  <EmptyState.Actions />
</EmptyState>
```

Every part is optional, and the parts are laid out in that order whatever order
you write them in.

## Playground

```tsx
function PlaygroundDemo() {
  return (
    <EmptyState>
      <EmptyState.Icon>
        <img src={illustrations.gray} alt="" />
      </EmptyState.Icon>
      <EmptyState.Title as="h3">No flights found</EmptyState.Title>
      <EmptyState.Description>
        Try other dates or a nearby airport to see more results.
      </EmptyState.Description>
      <EmptyState.Actions>
        <Button variant="neutral" appearance="outlined">
          Clear filters
        </Button>
        <Button variant="info">Change dates</Button>
        <Button variant="info" appearance="text">
          Learn more
        </Button>
      </EmptyState.Actions>
    </EmptyState>
  );
}

render(<PlaygroundDemo />);
```

## Types

`type` picks the surface. `basic` (the default) has none and blends into the
page; `light` and `divided` sit on a bordered card; `dark` and `primary` invert
the text. The recipe does not recolour the actions: on `dark` and `primary`, use
`variant="white"` Buttons.

```tsx
const types = [
  { type: 'basic', art: illustrations.gray },
  { type: 'light', art: illustrations.gray },
  { type: 'divided', art: illustrations.gray },
  { type: 'dark', art: illustrations.info, onColor: true },
  { type: 'primary', art: illustrations.primary, onColor: true },
];

function TypesDemo() {
  return (
    <div className="grid w-full gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {types.map(({ type, art, onColor }) => (
        <EmptyState key={type} type={type} size="small">
          <EmptyState.Icon>
            <img src={art} alt="" />
          </EmptyState.Icon>
          <EmptyState.Title>{type}</EmptyState.Title>
          <EmptyState.Description>
            Nothing to show here yet.
          </EmptyState.Description>
          <EmptyState.Actions>
            <Button size="small" variant={onColor ? 'white' : 'info'}>
              Refresh
            </Button>
          </EmptyState.Actions>
        </EmptyState>
      ))}
    </div>
  );
}

render(<TypesDemo />);
```

## Sizes

`size` scales the illustration (128px or 96px), the typography and the spacing.
Use `small` inside compact containers such as a table or a card; match the
Buttons' `size` to it.

```tsx
function SizesDemo() {
  return (
    <div className="flex w-full flex-wrap items-start justify-center gap-6">
      {['base', 'small'].map(size => (
        <EmptyState key={size} type="divided" size={size}>
          <EmptyState.Icon>
            <img src={illustrations.gray} alt="" />
          </EmptyState.Icon>
          <EmptyState.Title>No results</EmptyState.Title>
          <EmptyState.Description>Size {size}.</EmptyState.Description>
          <EmptyState.Actions>
            <Button size={size}>Search again</Button>
          </EmptyState.Actions>
        </EmptyState>
      ))}
    </div>
  );
}

render(<SizesDemo />);
```

## Illustration and icon

`EmptyState.Icon` is a box sized for the Takeoff empty-state illustrations: an
`svg` or `img` child fills it. The illustrations are not bundled — export them
from the Takeoff Figma library and pass them in, picking the `gray`, `info` or
`primary` style that suits the surface. A plain icon works too; give it its own
size.

```tsx
function IconDemo() {
  return (
    <EmptyState size="small">
      <EmptyState.Icon>
        <SearchIconOutlinedRounded style={{ width: 48, height: 48 }} />
      </EmptyState.Icon>
      <EmptyState.Title>No matches</EmptyState.Title>
      <EmptyState.Description>
        Check the spelling or try a shorter term.
      </EmptyState.Description>
    </EmptyState>
  );
}

render(<IconDemo />);
```

## Actions

`EmptyState.Actions` centres its Buttons in a wrapping row. A Button with
`appearance="text"` takes its own line under the others, as the link in the
playground does.

## Inside a table

`Table` renders its `emptyState` node in a full-width cell, so a small
`EmptyState` fits there.

```tsx
function TableDemo() {
  const columns = [
    { id: 'flight', header: 'Flight', accessor: 'flight' },
    { id: 'from', header: 'From', accessor: 'from' },
    { id: 'to', header: 'To', accessor: 'to' },
  ];
  return (
    <Table
      data={[]}
      columns={columns}
      getRowId={row => row.id}
      bordered
      emptyState={
        <EmptyState size="small">
          <EmptyState.Icon>
            <img src={illustrations.gray} alt="" />
          </EmptyState.Icon>
          <EmptyState.Title>No flights yet</EmptyState.Title>
          <EmptyState.Description>
            Booked flights show up here.
          </EmptyState.Description>
          <EmptyState.Actions>
            <Button size="small">Book a flight</Button>
          </EmptyState.Actions>
        </EmptyState>
      }
    />
  );
}

render(<TableDemo />);
```

## Accessibility

- The root renders no role. When the block replaces results in place (after a
  search, for example), add `role="status"` so the change is announced.
- `EmptyState.Title` renders a `div`. Pass `as="h2"` (or the level that fits the
  page) to put it in the heading outline.
- `EmptyState.Icon` is `aria-hidden` because the title carries the message. For
  an image that adds information, set `aria-hidden={false}` and give the image
  its `alt` text.

## API Reference

### EmptyState {#empty-state}

#### Props {#empty-state-props}

| Name       | Type                                                         | Default | Description                                                                                             |
| ---------- | ------------------------------------------------------------ | ------- | ------------------------------------------------------------------------------------------------------- |
| children   | `React.ReactNode`                                            | -       | `EmptyState.Icon`, `EmptyState.Title`, `EmptyState.Description` and `EmptyState.Actions`, in any order. |
| type       | `EmptyStateType`                                             | 'basic' | Surface treatment.                                                                                      |
| size       | `EmptyStateSize`                                             | 'base'  | Visual scale: illustration size, typography and spacing.                                                |
| classNames | `Partial<Record<"root", string>>`                            | -       | Per-slot class name overrides.                                                                          |
| slotProps  | `Partial<Record<"root", React.HTMLAttributes<HTMLElement>>>` | -       | Per-slot HTML attribute overrides.                                                                      |
| className  | `string`                                                     | -       | Appends custom classes to the root slot of this part.                                                   |

#### Data attributes {#empty-state-data-attributes}

| Attribute        | Applied when | Purpose                                                                                     |
| ---------------- | ------------ | ------------------------------------------------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot.                                       |
| data-type        | Always       | Reflects the resolved `type` prop (`basic` \| `light` \| `divided` \| `dark` \| `primary`). |
| data-size        | Always       | Reflects the resolved `size` prop (`small` \| `base`).                                      |

### EmptyState.Icon {#empty-state-icon}

#### Data attributes {#empty-state-icon-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### EmptyState.Title {#empty-state-title}

#### Data attributes {#empty-state-title-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### EmptyState.Description {#empty-state-description}

#### Data attributes {#empty-state-description-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### EmptyState.Actions {#empty-state-actions}

#### Data attributes {#empty-state-actions-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### Type Definitions {#empty-state-type-definitions}

| Name           | Definition                                               |
| -------------- | -------------------------------------------------------- |
| EmptyStateType | `'basic' \| 'light' \| 'divided' \| 'dark' \| 'primary'` |
| EmptyStateSize | `'small' \| 'base'`                                      |

## When to use

Empty lists, searches with no results, a first-run screen, a table's
`emptyState`. Not this — use `takeoff-alert` for a message about something that
went wrong, and `takeoff-skeleton` / `takeoff-spinner` while data is still
loading.
