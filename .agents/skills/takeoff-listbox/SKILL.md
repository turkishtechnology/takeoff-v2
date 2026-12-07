---
name: takeoff-listbox
description:
  'Builds an always-visible list of options to pick one or several from — the
  Listbox from @takeoff-ui/react-spar (Takeoff UI / Spar React): single or
  multiple selection, a header with title and badge, a search band, groups, item
  icons, avatars and descriptions, error and empty states. Trigger contexts a
  developer would type: listbox, list box, selectable list, pick list, option
  list, multi-select list, checklist of options, list with search, inline
  select, TkListbox. Use this skill WHENEVER building, adding, importing,
  styling, or fixing a Listbox (or an on-page selectable list) in a React app
  that uses @takeoff-ui/react-spar / Takeoff / Spar.'
---

# Listbox — @takeoff-ui/react-spar

`Listbox` is a list of options that stays on the page: pick one option or, with
`multiple`, several. A header names the list, an optional search band narrows
it, and items can carry an icon or avatar, a description and group headings.

**When to use:** A choice that should stay visible — a filter panel, a
destination picker inside a card, a side-by-side list of options. Not for a
compact form control that opens a popover (use `Select`), a menu of commands
(use `Dropdown`), or navigation (use `Sidebar`).

## Setup

Requires the Takeoff provider + token CSS mounted once at the app root (see the
`takeoff-ui` skill or the installation docs). Then import:

```tsx
import { Listbox } from '@takeoff-ui/react-spar';
```

## Compound parts

- `Listbox` — the bordered card; owns the selection (`value` / `defaultValue` /
  `onValueChange`, `multiple`) and `invalid` / `required` / `disabled` (also
  inherited from a surrounding `Field`).
- `Listbox.Header` — top band (`type`): `Listbox.Subheading`, `Listbox.Title`
  and trailing content such as a `Badge`.
- `Listbox.Subheading` — the caption over the title (an item count).
- `Listbox.Title` — the title; it names the listbox.
- `Listbox.Search` — a `role="search"` band with a native search field (`type`,
  `value` / `defaultValue` / `onValueChange`, `disabled`). It does not filter:
  render only the matching items.
- `Listbox.Content` — the `role="listbox"` scroll area; a single tab stop.
- `Listbox.Item` — one option: `value`, label (children), `startContent`,
  `description`, `variant`, `disabled`, `textValue`; a check shows while
  selected.
- `Listbox.Group` / `Listbox.GroupLabel` — a labelled `role="group"` of items.
- `Listbox.Separator` — a divider between items.
- `Listbox.Empty` — rendered in place of `Listbox.Content` when there is nothing
  to list, typically an `EmptyState`.

## Basic usage

```tsx
<Listbox defaultValue="ist">
  <Listbox.Header>
    <Listbox.Subheading>3 airports</Listbox.Subheading>
    <Listbox.Title>Destination</Listbox.Title>
  </Listbox.Header>
  <Listbox.Content>
    <Listbox.Item value="ist">Istanbul</Listbox.Item>
    <Listbox.Item value="lhr">London</Listbox.Item>
    <Listbox.Item value="jfk">New York</Listbox.Item>
  </Listbox.Content>
</Listbox>
```

Without a `Listbox.Title`, name the list with `aria-label` on `Listbox.Content`,
or wrap the Listbox in a `Field` with a `Field.Label`.

## Examples

### Multiple selection, controlled

```tsx
const [cabins, setCabins] = useState<ListboxValue>(['economy']);

<Listbox multiple value={cabins} onValueChange={setCabins}>
  <Listbox.Content aria-label="Cabins">
    <Listbox.Item value="economy">Economy</Listbox.Item>
    <Listbox.Item value="business">Business</Listbox.Item>
    <Listbox.Item value="first" disabled>
      First class
    </Listbox.Item>
  </Listbox.Content>
</Listbox>;
```

In single mode the value is a string and selecting the selected item keeps it;
with `multiple` it is an array and each click or Space toggles one item.

### Search, groups and the empty state

```tsx
const [query, setQuery] = useState('');
const matches = airports.filter(a =>
  a.label.toLowerCase().includes(query.toLowerCase()),
);

<Listbox value={value} onValueChange={setValue} style={{ height: 420 }}>
  <Listbox.Header type="primary">
    <Listbox.Title>Destination</Listbox.Title>
    <Badge>{matches.length}</Badge>
  </Listbox.Header>
  <Listbox.Search value={query} onValueChange={setQuery} />
  {matches.length ? (
    <Listbox.Content>
      <Listbox.Group>
        <Listbox.GroupLabel>Europe</Listbox.GroupLabel>
        {matches.map(a => (
          <Listbox.Item
            key={a.value}
            value={a.value}
            description={a.code}
            startContent={<AirplaneIconOutlinedRounded />}
          >
            {a.label}
          </Listbox.Item>
        ))}
      </Listbox.Group>
      <Listbox.Separator />
    </Listbox.Content>
  ) : (
    <Listbox.Empty>
      <EmptyState size="small">
        <EmptyState.Title>No Data</EmptyState.Title>
      </EmptyState>
    </Listbox.Empty>
  )}
</Listbox>;
```

Give the Listbox a height (or max-height) and the content scrolls. The root
fills its container's width.

### In a Field, with an error

```tsx
<Field invalid required>
  <Field.Label>Destination</Field.Label>
  <Listbox name="destination">
    <Listbox.Content>{/* items */}</Listbox.Content>
  </Listbox>
  <Field.ErrorMessage>Pick a destination to continue.</Field.ErrorMessage>
</Field>
```

`name` submits each selected value as a hidden input.

### Translated labels

```tsx
<Listbox labels={{ search: 'Ara' }}>
  <Listbox.Search />
  {/* … */}
</Listbox>
```

`Listbox.Search` takes an explicit `placeholder` and `aria-label` too.

## Key props

| Prop            | Type                                                     | Default     | Notes                                                                   |
| --------------- | -------------------------------------------------------- | ----------- | ----------------------------------------------------------------------- |
| `value`         | `string \| string[]`                                     | -           | Controlled selection (an array with `multiple`).                        |
| `defaultValue`  | `string \| string[]`                                     | -           | Uncontrolled initial selection.                                         |
| `onValueChange` | `(value: ListboxValue) => void`                          | -           | Fires on every selection change.                                        |
| `multiple`      | `boolean`                                                | `false`     | Any number of items; clicks toggle.                                     |
| `disabled`      | `boolean`                                                | `false`     | The whole list leaves the tab order.                                    |
| `invalid`       | `boolean`                                                | `false`     | Error border, `aria-invalid`; inherited from a `Field`.                 |
| `required`      | `boolean`                                                | `false`     | `aria-required`; inherited from a `Field`.                              |
| `name`          | `string`                                                 | -           | Form name; one hidden input per selected value.                         |
| `id`            | `string`                                                 | -           | Seeds the ids of the list, its label and options.                       |
| `size`          | `'small' \| 'base' \| 'large'`                           | `'base'`    | Item scale; `data-size` on the root.                                    |
| `labels`        | `Partial<ListboxLabels>`                                 | -           | `search`; merged over provider `defaultProps.labels`.                   |
| `type`          | `'basic' \| 'divided' \| 'light' \| 'dark' \| 'primary'` | see notes   | On `Listbox.Header` (`'divided'`) / `Listbox.Search` (`'basic'`).       |
| `placeholder`   | `string`                                                 | `'Search'`  | On `Listbox.Search`; defaults to `labels.search`, as does `aria-label`. |
| `variant`       | `'neutral' \| 'info' \| 'danger'`                        | `'neutral'` | On `Listbox.Item`: label colour and selection border.                   |
| `startContent`  | `ReactNode`                                              | -           | On `Listbox.Item`: icon, `Avatar` or `Sign`.                            |
| `description`   | `ReactNode`                                              | -           | On `Listbox.Item`: second line, linked by `aria-describedby`.           |
| `textValue`     | `string`                                                 | -           | On `Listbox.Item`: typeahead text when children are not plain text.     |

Full props, events, data attributes & type definitions: see
`references/full-docs.md`.

## Accessibility

- `Listbox.Content` is `role="listbox"` (with `aria-multiselectable` for
  `multiple`); items are `role="option"` with `aria-selected`. Focus stays on
  the list and the active item is tracked with `aria-activedescendant`.
- The list is named by `Listbox.Title`, a `Field.Label`, or an `aria-label` on
  `Listbox.Content` — always provide one.
- ArrowUp / ArrowDown / Home / End move between items (no wrap, disabled items
  skipped); Space or Enter selects; typing jumps to a matching item.
- Groups are `role="group"`, named by their `Listbox.GroupLabel`.
- `Listbox.Empty` is a polite `role="status"`, so a search that empties the list
  is announced.

## Reference

- Full component docs (Copy page): `references/full-docs.md`
- Live docs: https://v2.takeoffui.com/docs/components/listbox
- Source: `packages/react-spar/src/components/listbox/`
- Spar primitive: `packages/spar/src/components/Listbox/`
