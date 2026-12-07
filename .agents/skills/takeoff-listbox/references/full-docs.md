# Listbox

`Listbox` is a list of options that stays on the page, unlike a `Select`, which
opens one in a popover. Pick one option or, with `multiple`, several. A header
names the list, an optional search band narrows it, and items can carry an icon
or avatar, a description, and group headings.

## Usage

```tsx
import { Listbox } from '@takeoff-ui/react-spar';
```

```tsx
<Listbox defaultValue="ist">
  <Listbox.Header>
    <Listbox.Subheading>3 airports</Listbox.Subheading>
    <Listbox.Title>Destination</Listbox.Title>
    <Badge>3</Badge>
  </Listbox.Header>
  <Listbox.Search value={query} onValueChange={setQuery} />
  <Listbox.Content>
    <Listbox.Group>
      <Listbox.GroupLabel>Europe</Listbox.GroupLabel>
      <Listbox.Item value="ist" description="Istanbul Airport">
        Istanbul
      </Listbox.Item>
    </Listbox.Group>
    <Listbox.Separator />
    <Listbox.Item value="jfk">New York</Listbox.Item>
  </Listbox.Content>
</Listbox>
```

`Listbox.Title` names the list. Without a title, put an `aria-label` on
`Listbox.Content`, or wrap the Listbox in a `Field` with a `Field.Label`.

## Playground

`value` / `onValueChange` are a controlled pair; `defaultValue` starts an
uncontrolled listbox. `Listbox.Search` only reports what is typed: render the
matching items yourself, and render `Listbox.Empty` in place of
`Listbox.Content` when nothing matches.

```tsx
const airports = [
  {
    value: 'ist',
    label: 'Istanbul',
    description: 'Istanbul Airport · IST',
    region: 'Europe',
  },
  {
    value: 'saw',
    label: 'Sabiha Gökçen',
    description: 'Istanbul · SAW',
    region: 'Europe',
  },
  {
    value: 'lhr',
    label: 'London Heathrow',
    description: 'London · LHR',
    region: 'Europe',
  },
  {
    value: 'cdg',
    label: 'Paris Charles de Gaulle',
    description: 'Paris · CDG',
    region: 'Europe',
  },
  {
    value: 'jfk',
    label: 'New York JFK',
    description: 'New York · JFK',
    region: 'Americas',
  },
  {
    value: 'gru',
    label: 'São Paulo Guarulhos',
    description: 'São Paulo · GRU',
    region: 'Americas',
  },
  {
    value: 'nrt',
    label: 'Tokyo Narita',
    description: 'Tokyo · NRT',
    region: 'Asia',
  },
];

function PlaygroundDemo() {
  const [value, setValue] = React.useState('ist');
  const [query, setQuery] = React.useState('');
  const matches = airports.filter(airport =>
    airport.label.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const regions = [...new Set(matches.map(airport => airport.region))];

  return (
    <div style={{ width: 340 }}>
      <Listbox value={value} onValueChange={setValue} style={{ height: 480 }}>
        <Listbox.Header>
          <Listbox.Subheading>{airports.length} airports</Listbox.Subheading>
          <Listbox.Title>Destination</Listbox.Title>
          <Badge variant="info" appearance="filledLight">
            {value.toUpperCase()}
          </Badge>
        </Listbox.Header>
        <Listbox.Search value={query} onValueChange={setQuery} />
        {matches.length ? (
          <Listbox.Content>
            {regions.map((region, index) => (
              <React.Fragment key={region}>
                {index > 0 ? <Listbox.Separator /> : null}
                <Listbox.Group>
                  <Listbox.GroupLabel>{region}</Listbox.GroupLabel>
                  {matches
                    .filter(airport => airport.region === region)
                    .map(airport => (
                      <Listbox.Item
                        key={airport.value}
                        value={airport.value}
                        description={airport.description}
                        startContent={<AirplaneIconOutlinedRounded />}
                      >
                        {airport.label}
                      </Listbox.Item>
                    ))}
                </Listbox.Group>
              </React.Fragment>
            ))}
          </Listbox.Content>
        ) : (
          <Listbox.Empty>
            <EmptyState size="small">
              <EmptyState.Title>No Data</EmptyState.Title>
            </EmptyState>
          </Listbox.Empty>
        )}
      </Listbox>
    </div>
  );
}

render(<PlaygroundDemo />);
```

## Multiple selection

With `multiple`, the value is an array and every click or Space toggles one
option. Without it, selecting an option replaces the value, and selecting the
selected option keeps it.

```tsx
function MultipleDemo() {
  const [value, setValue] = React.useState(['economy', 'business']);

  return (
    <div className="flex flex-wrap items-start gap-6">
      <div style={{ width: 300 }}>
        <Listbox multiple value={value} onValueChange={setValue}>
          <Listbox.Header>
            <Listbox.Subheading>{value.length} selected</Listbox.Subheading>
            <Listbox.Title>Cabins</Listbox.Title>
          </Listbox.Header>
          <Listbox.Content>
            <Listbox.Item value="economy">Economy</Listbox.Item>
            <Listbox.Item value="premium">Premium economy</Listbox.Item>
            <Listbox.Item value="business">Business</Listbox.Item>
            <Listbox.Item value="first" disabled>
              First class
            </Listbox.Item>
          </Listbox.Content>
        </Listbox>
      </div>
      <code>{JSON.stringify(value)}</code>
    </div>
  );
}

render(<MultipleDemo />);
```

## Header and search bands

`Listbox.Header` and `Listbox.Search` take a `type`: `basic`, `divided` (a
border toward the list), `light` (a light band), `dark` or `primary` (a filled
band). The header defaults to `divided` and the search band to `basic`. Content
after the title, such as a `Badge`, sits at the end of the header.

```tsx
<div className="flex flex-wrap items-start gap-6">
  {['basic', 'divided', 'light', 'dark', 'primary'].map(type => (
    <div key={type} style={{ width: 260 }}>
      <Listbox defaultValue="ist">
        <Listbox.Header type={type}>
          <Listbox.Subheading>{type}</Listbox.Subheading>
          <Listbox.Title>Destination</Listbox.Title>
          <Badge variant="info" appearance="filledLight">
            3
          </Badge>
        </Listbox.Header>
        <Listbox.Search type={type} />
        <Listbox.Content>
          <Listbox.Item value="ist">Istanbul</Listbox.Item>
          <Listbox.Item value="lhr">London</Listbox.Item>
          <Listbox.Item value="jfk">New York</Listbox.Item>
        </Listbox.Content>
      </Listbox>
    </div>
  ))}
</div>
```

## Size

`size` scales the items: `small`, `base` (the default) or `large`.

```tsx
<div className="flex flex-wrap items-start gap-6">
  {['small', 'base', 'large'].map(size => (
    <div key={size} style={{ width: 260 }}>
      <Listbox size={size} defaultValue="ist" aria-label={size + ' listbox'}>
        <Listbox.Content aria-label={size}>
          <Listbox.Item
            value="ist"
            startContent={<AirplaneIconOutlinedRounded />}
          >
            Istanbul
          </Listbox.Item>
          <Listbox.Item
            value="lhr"
            startContent={<AirplaneIconOutlinedRounded />}
          >
            London
          </Listbox.Item>
          <Listbox.Item
            value="jfk"
            startContent={<AirplaneIconOutlinedRounded />}
          >
            New York
          </Listbox.Item>
        </Listbox.Content>
      </Listbox>
    </div>
  ))}
</div>
```

## Items

`startContent` holds an icon or an `Avatar`, and `description` a secondary line
that also describes the option to assistive technology. A selected item shows a
check. `variant` colours the label and the selection border: `neutral` (the
default), `info` or `danger`. `disabled` keeps an item visible but out of reach
of the pointer and the keyboard.

```tsx
<div className="flex flex-wrap items-start gap-6">
  <div style={{ width: 300 }}>
    <Listbox multiple defaultValue={['selected']}>
      <Listbox.Content aria-label="Item states">
        <Listbox.Item
          value="default"
          startContent={<UserIconOutlinedRounded />}
          description="A secondary line"
        >
          Default
        </Listbox.Item>
        <Listbox.Item
          value="selected"
          startContent={<StarIconOutlinedRounded />}
        >
          Selected
        </Listbox.Item>
        <Listbox.Item
          value="disabled"
          disabled
          startContent={<FlagIconOutlinedRounded />}
        >
          Disabled
        </Listbox.Item>
        <Listbox.Item
          value="avatar"
          startContent={<Avatar name="Ada Lovelace" size="small" />}
        >
          Ada Lovelace
        </Listbox.Item>
      </Listbox.Content>
    </Listbox>
  </div>
  <div style={{ width: 300 }}>
    <Listbox multiple defaultValue={['info-selected', 'danger-selected']}>
      <Listbox.Content aria-label="Item variants">
        <Listbox.Item value="info" variant="info">
          Info
        </Listbox.Item>
        <Listbox.Item value="info-selected" variant="info">
          Info, selected
        </Listbox.Item>
        <Listbox.Item value="danger" variant="danger">
          Danger
        </Listbox.Item>
        <Listbox.Item value="danger-selected" variant="danger">
          Danger, selected
        </Listbox.Item>
      </Listbox.Content>
    </Listbox>
  </div>
</div>
```

## Error and empty states

`invalid` draws the error border and sets `aria-invalid`; inside a `Field`, the
Listbox takes `invalid`, `required`, `disabled` and the label from the field.
`Listbox.Empty` is what an empty list shows, typically an `EmptyState`, with the
search band disabled.

```tsx
<div className="flex flex-wrap items-start gap-6">
  <div style={{ width: 300 }}>
    <Field invalid required>
      <Field.Label>Destination</Field.Label>
      <Listbox>
        <Listbox.Content>
          <Listbox.Item value="ist">Istanbul</Listbox.Item>
          <Listbox.Item value="lhr">London</Listbox.Item>
          <Listbox.Item value="jfk">New York</Listbox.Item>
        </Listbox.Content>
      </Listbox>
      <Field.ErrorMessage>Pick a destination to continue.</Field.ErrorMessage>
    </Field>
  </div>
  <div style={{ width: 300 }}>
    <Listbox>
      <Listbox.Header>
        <Listbox.Subheading>0 items</Listbox.Subheading>
        <Listbox.Title>Destination</Listbox.Title>
      </Listbox.Header>
      <Listbox.Search disabled />
      <Listbox.Empty>
        <EmptyState size="small">
          <EmptyState.Title>No Data</EmptyState.Title>
        </EmptyState>
      </Listbox.Empty>
    </Listbox>
  </div>
</div>
```

## Labels

`labels.search` (`"Search"`) is the placeholder and accessible name of
`Listbox.Search`, merged per key over provider `defaultProps.labels`. An
explicit `placeholder` or `aria-label` wins.

## Accessibility & Keyboard

- `Listbox.Content` is a `role="listbox"` and a single tab stop. Options are
  `role="option"` with `aria-selected`; the focused option is tracked with
  `aria-activedescendant`, so focus stays on the list.
- With `multiple`, the list carries `aria-multiselectable="true"`.
- `Listbox.Group` is a `role="group"` named by its `Listbox.GroupLabel`.
- `invalid`, `required` and `disabled` set `aria-invalid`, `aria-required` and
  `aria-disabled` on the list. A disabled list leaves the tab order.
- `Listbox.Search` is a `role="search"` region around a native search field.
- `Listbox.Empty` is a polite `role="status"`, so a search that empties the list
  is announced.
- ArrowDown / ArrowUp move to the next or previous option and Home / End to the
  first or last, skipping disabled ones. Focus does not wrap.
- Space or Enter selects the focused option (toggles it with `multiple`).
- Typing characters moves to the next option whose text starts with them.
- With a `name`, the selection is submitted with the surrounding form.

## API Reference

### Listbox {#listbox}

#### Props {#listbox-props}

| Name         | Type                     | Default | Description                                                                                                                      |
| ------------ | ------------------------ | ------- | -------------------------------------------------------------------------------------------------------------------------------- |
| children     | `React.ReactNode`        | -       | Header, search, content (or empty state).                                                                                        |
| size         | `ListboxSize`            | 'base'  | Size of the items. Emitted as `data-size`.                                                                                       |
| labels       | `Partial<ListboxLabels>` | -       | Per-key overrides of the user-facing strings, merged over provider `defaultProps.labels`.                                        |
| defaultValue | `ListboxValue`           | -       | Uncontrolled initial selected value(s). Used only on mount.                                                                      |
| id           | `string`                 | -       | Root id. Seeds the ids of the listbox, its label and its options.                                                                |
| multiple     | `boolean`                | false   | When `true`, any number of options can be selected; activating an option toggles it.                                             |
| value        | `ListboxValue`           | -       | Controlled selected value(s). Match the `value` of the selected options.                                                         |
| disabled     | `boolean`                | false   | Disables the whole list: it leaves the tab order and ignores keys and clicks. Inherited from a surrounding `Field` when not set. |
| name         | `string`                 | -       | Form field name. Each selected value is submitted as a hidden input.                                                             |
| required     | `boolean`                | false   | Marks a selection as required (`aria-required`). Inherited from a surrounding `Field` when not set.                              |
| invalid      | `boolean`                | false   | Marks the list invalid (`aria-invalid`). Inherited from a surrounding `Field` when not set.                                      |
| className    | `string`                 | -       | Appends custom classes to the root slot of this part.                                                                            |

#### Events {#listbox-events}

| Name          | Type                            | Default | Description                                                                                                                  |
| ------------- | ------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------- |
| onValueChange | `(value: ListboxValue) => void` | -       | Fired when the selection changes. The payload keeps the canonical shape: a string in single mode, an array in multiple mode. |

#### Data attributes {#listbox-data-attributes}

| Attribute        | Applied when                                          | Purpose                                                                              |
| ---------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------ |
| data-slot="root" | Always                                                | Stable selector for wrapper styling on the root slot.                                |
| data-size        | Always                                                | Reflects the resolved `size` (`small` \| `base` \| `large`). Emitted by the wrapper. |
| data-invalid     | When `invalid` is true (or inherited from a `Field`). | Theme hook for the error border. Emitted by Spar.                                    |
| data-disabled    | When `disabled` is true.                              | Theme hook for the disabled listbox. Emitted by Spar.                                |
| data-required    | When `required` is true.                              | Theme hook for a required listbox. Emitted by Spar.                                  |

### Listbox.Header {#listbox-header}

#### Props {#listbox-header-props}

| Name      | Type              | Default   | Description                                                                   |
| --------- | ----------------- | --------- | ----------------------------------------------------------------------------- |
| children  | `React.ReactNode` | -         | `Listbox.Subheading`, `Listbox.Title` and trailing content such as a `Badge`. |
| type      | `ListboxBandType` | 'divided' | Band style. Emitted as `data-type`.                                           |
| className | `string`          | -         | Appends custom classes to the root slot of this part.                         |

#### Data attributes {#listbox-header-data-attributes}

| Attribute        | Applied when | Purpose                                                                                                        |
| ---------------- | ------------ | -------------------------------------------------------------------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot.                                                          |
| data-type        | Always       | Reflects the resolved `type` (`basic` \| `divided` \| `light` \| `dark` \| `primary`). Emitted by the wrapper. |

### Listbox.Subheading {#listbox-subheading}

#### Data attributes {#listbox-subheading-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### Listbox.Title {#listbox-title}

#### Data attributes {#listbox-title-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### Listbox.Search {#listbox-search}

#### Props {#listbox-search-props}

| Name         | Type              | Default | Description                                           |
| ------------ | ----------------- | ------- | ----------------------------------------------------- |
| type         | `ListboxBandType` | 'basic' | Band style. Emitted as `data-type`.                   |
| value        | `string`          | -       | Controlled search text.                               |
| defaultValue | `string`          | -       | Uncontrolled initial search text.                     |
| disabled     | `boolean`         | false   | Disables the field, as over an empty list.            |
| placeholder  | `string`          | -       | Placeholder. Defaults to `labels.search`.             |
| aria-label   | `string`          | -       | Accessible name. Defaults to `labels.search`.         |
| className    | `string`          | -       | Appends custom classes to the root slot of this part. |

#### Events {#listbox-search-events}

| Name          | Type                      | Default | Description                                                        |
| ------------- | ------------------------- | ------- | ------------------------------------------------------------------ |
| onValueChange | `(value: string) => void` | -       | Fires with the text on every edit. Render only the matching items. |

#### Data attributes {#listbox-search-data-attributes}

| Attribute         | Applied when | Purpose                                                                                                        |
| ----------------- | ------------ | -------------------------------------------------------------------------------------------------------------- |
| data-slot="root"  | Always       | Stable selector for wrapper styling on the root slot.                                                          |
| data-slot="input" | Always       | Stable selector for the `input` slot.                                                                          |
| data-slot="icon"  | Always       | Stable selector for the `icon` slot.                                                                           |
| data-type         | Always       | Reflects the resolved `type` (`basic` \| `divided` \| `light` \| `dark` \| `primary`). Emitted by the wrapper. |

### Listbox.Content {#listbox-content}

#### Data attributes {#listbox-content-data-attributes}

| Attribute        | Applied when                  | Purpose                                                 |
| ---------------- | ----------------------------- | ------------------------------------------------------- |
| data-slot="root" | Always                        | Stable selector for wrapper styling on the root slot.   |
| data-invalid     | When the listbox is invalid.  | Theme hook, alongside `aria-invalid`. Emitted by Spar.  |
| data-disabled    | When the listbox is disabled. | Theme hook, alongside `aria-disabled`. Emitted by Spar. |

### Listbox.Item {#listbox-item}

#### Props {#listbox-item-props}

| Name         | Type                 | Default   | Description                                                                    |
| ------------ | -------------------- | --------- | ------------------------------------------------------------------------------ |
| children     | `React.ReactNode`    | -         | The label.                                                                     |
| variant      | `ListboxItemVariant` | 'neutral' | Label colour and selection border. Emitted as `data-variant`.                  |
| startContent | `React.ReactNode`    | -         | Content before the label: an icon, an `Avatar`, a `Sign`.                      |
| description  | `React.ReactNode`    | -         | Secondary line under the label, linked to the option by `aria-describedby`.    |
| value        | `string`             | -         | The value this option contributes to the selection. Unique within the listbox. |
| disabled     | `boolean`            | false     | Disables the option: it cannot be selected and the keyboard skips it.          |
| textValue    | `string`             | -         | Text typeahead matches against. Defaults to the option's text content.         |
| className    | `string`             | -         | Appends custom classes to the root slot of this part.                          |

#### Data attributes {#listbox-item-data-attributes}

| Attribute                 | Applied when                              | Purpose                                                                                    |
| ------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------ |
| data-slot="root"          | Always                                    | Stable selector for wrapper styling on the root slot.                                      |
| data-slot="start-content" | When `startContent` is set.               | Stable selector for the `start-content` slot.                                              |
| data-slot="text"          | Always                                    | Stable selector for the `text` slot.                                                       |
| data-slot="label"         | Always                                    | Stable selector for the `label` slot.                                                      |
| data-slot="description"   | When `description` is set.                | Stable selector for the `description` slot.                                                |
| data-slot="indicator"     | While selected.                           | Stable selector for the `indicator` slot.                                                  |
| data-variant              | Always                                    | Reflects the resolved `variant` (`neutral` \| `info` \| `danger`). Emitted by the wrapper. |
| data-state                | Always                                    | `checked` or `unchecked`, alongside `aria-selected`. Emitted by Spar.                      |
| data-highlighted          | While the item is the active descendant.  | Theme hook for the keyboard focus border. Emitted by Spar.                                 |
| data-disabled             | When the item or the listbox is disabled. | Theme hook for the disabled item. Emitted by Spar.                                         |

### Listbox.Group {#listbox-group}

#### Data attributes {#listbox-group-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### Listbox.GroupLabel {#listbox-group-label}

#### Data attributes {#listbox-group-label-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### Listbox.Separator {#listbox-separator}

#### Data attributes {#listbox-separator-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### Listbox.Empty {#listbox-empty}

#### Data attributes {#listbox-empty-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### Type Definitions {#listbox-type-definitions}

| Name               | Definition                                               |
| ------------------ | -------------------------------------------------------- |
| ListboxSize        | `'small' \| 'base' \| 'large'`                           |
| ListboxLabels      | `{ search: string }`                                     |
| ListboxValue       | `string \| string[]`                                     |
| ListboxBandType    | `'basic' \| 'divided' \| 'light' \| 'dark' \| 'primary'` |
| ListboxItemVariant | `'neutral' \| 'info' \| 'danger'`                        |
