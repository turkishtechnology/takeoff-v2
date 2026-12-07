# TreeView

`TreeView` shows a hierarchy — folders, categories, organisational units — as a
nested list. Branches expand and collapse, items can be selected, and with
`checkable` every item gets a checkbox whose state cascades through the tree.
Behavior — the value models, the keyboard and the ARIA wiring — comes from the
headless Spar `Tree` primitive; the look follows the Takeoff design.

## Usage

```tsx
import { TreeView } from '@takeoff-ui/react-spar';
```

```tsx
<TreeView>
  <TreeView.Item>
    <TreeView.ItemContent>
      <TreeView.ItemIcon />
      <TreeView.ItemLabel />
    </TreeView.ItemContent>
    <TreeView.Group>
      <TreeView.Item />
    </TreeView.Group>
  </TreeView.Item>
</TreeView>
```

Every item needs a `value` that is unique in the tree. The expand caret renders
on its own for items that have children, and the checkbox for every item of a
`checkable` tree. Give the tree an `aria-label` (or `aria-labelledby`).

## Playground

```tsx
function PlaygroundDemo() {
  const [selected, setSelected] = React.useState(['boarding']);

  const Node = ({ value, label, children }) => (
    <TreeView.Item value={value}>
      <TreeView.ItemContent>
        <TreeView.ItemIcon>
          {children ? (
            <FolderCopyIconOutlinedRounded />
          ) : (
            <FileIconOutlinedRounded />
          )}
        </TreeView.ItemIcon>
        <TreeView.ItemLabel>{label}</TreeView.ItemLabel>
      </TreeView.ItemContent>
      {children && <TreeView.Group>{children}</TreeView.Group>}
    </TreeView.Item>
  );

  return (
    <div style={{ width: 260 }}>
      <TreeView
        aria-label="Operations"
        type="divided"
        defaultExpanded={['flights', 'ist']}
        value={selected}
        onValueChange={setSelected}
      >
        <Node value="flights" label="Flights">
          <Node value="ist" label="Istanbul">
            <Node value="boarding" label="Boarding list" />
            <Node value="manifest" label="Cargo manifest" />
          </Node>
          <Node value="lhr" label="London">
            <Node value="crew" label="Crew roster" />
          </Node>
        </Node>
        <Node value="reports" label="Reports">
          <Node value="daily" label="Daily summary" />
        </Node>
        <Node value="readme" label="Readme" />
      </TreeView>
      <p>Selected: {selected.join(', ') || 'none'}</p>
    </div>
  );
}

render(<PlaygroundDemo />);
```

## Types

`basic` has no container, `divided` adds a border and padding, `light` the same
border on a light background.

```tsx
const Sample = props => (
  <TreeView
    aria-label={props.type}
    defaultExpanded={['a']}
    defaultValue={['a2']}
    {...props}
  >
    <TreeView.Item value="a">
      <TreeView.ItemContent>
        <TreeView.ItemIcon>
          <FolderCopyIconOutlinedRounded />
        </TreeView.ItemIcon>
        <TreeView.ItemLabel>Documents</TreeView.ItemLabel>
      </TreeView.ItemContent>
      <TreeView.Group>
        <TreeView.Item value="a1">
          <TreeView.ItemContent>
            <TreeView.ItemIcon>
              <FileIconOutlinedRounded />
            </TreeView.ItemIcon>
            <TreeView.ItemLabel>Invoice.pdf</TreeView.ItemLabel>
          </TreeView.ItemContent>
        </TreeView.Item>
        <TreeView.Item value="a2">
          <TreeView.ItemContent>
            <TreeView.ItemIcon>
              <FileIconOutlinedRounded />
            </TreeView.ItemIcon>
            <TreeView.ItemLabel>Ticket.pdf</TreeView.ItemLabel>
          </TreeView.ItemContent>
        </TreeView.Item>
      </TreeView.Group>
    </TreeView.Item>
    <TreeView.Item value="b">
      <TreeView.ItemContent>
        <TreeView.ItemIcon>
          <FileIconOutlinedRounded />
        </TreeView.ItemIcon>
        <TreeView.ItemLabel>Readme</TreeView.ItemLabel>
      </TreeView.ItemContent>
    </TreeView.Item>
  </TreeView>
);

render(
  <div
    style={{
      display: 'flex',
      gap: 24,
      flexWrap: 'wrap',
      alignItems: 'flex-start',
    }}
  >
    <Sample type="basic" />
    <Sample type="divided" />
    <Sample type="light" />
  </div>,
);
```

## Sizes

```tsx
const Sample = ({ size }) => (
  <TreeView aria-label={size} size={size} type="divided" defaultValue={['b']}>
    {['a', 'b', 'c'].map(value => (
      <TreeView.Item key={value} value={value}>
        <TreeView.ItemContent>
          <TreeView.ItemIcon>
            <FileIconOutlinedRounded />
          </TreeView.ItemIcon>
          <TreeView.ItemLabel>Tree view label</TreeView.ItemLabel>
        </TreeView.ItemContent>
      </TreeView.Item>
    ))}
  </TreeView>
);

render(
  <div
    style={{
      display: 'flex',
      gap: 24,
      flexWrap: 'wrap',
      alignItems: 'flex-start',
    }}
  >
    <Sample size="small" />
    <Sample size="base" />
    <Sample size="large" />
  </div>,
);
```

## Selection

`selectionMode` is `single` by default: pressing an item selects it and the
selected row gets the brand pointer bar (`showPointer={false}` hides the bar).
`multiple` toggles each pressed item in or out of the selection, and `none`
turns selection off. `value` / `defaultValue` / `onValueChange` hold the
selected values.

`toggleTrigger="item"` (default) also expands or collapses a branch when its row
is pressed; with `toggleTrigger="icon"` only the caret does, so pressing a
branch only selects it.

```tsx
<TreeView
  aria-label="Inbox"
  type="divided"
  toggleTrigger="icon"
  defaultExpanded={['inbox']}
  style={{ width: 240 }}
>
  <TreeView.Item value="inbox">
    <TreeView.ItemContent>
      <TreeView.ItemIcon>
        <FolderCopyIconOutlinedRounded />
      </TreeView.ItemIcon>
      <TreeView.ItemLabel>Inbox</TreeView.ItemLabel>
      <Badge size="small" rounded>
        2
      </Badge>
    </TreeView.ItemContent>
    <TreeView.Group>
      <TreeView.Item value="ops">
        <TreeView.ItemContent>
          <TreeView.ItemIcon>
            <FileIconOutlinedRounded />
          </TreeView.ItemIcon>
          <TreeView.ItemLabel>Operations</TreeView.ItemLabel>
        </TreeView.ItemContent>
      </TreeView.Item>
      <TreeView.Item value="hr">
        <TreeView.ItemContent>
          <TreeView.ItemIcon>
            <FileIconOutlinedRounded />
          </TreeView.ItemIcon>
          <TreeView.ItemLabel>HR</TreeView.ItemLabel>
        </TreeView.ItemContent>
      </TreeView.Item>
    </TreeView.Group>
  </TreeView.Item>
</TreeView>
```

## Checkboxes

`checkable` adds a checkbox to every item. `checkStrategy` decides how checks
spread and what `onCheckedChange` reports:

- `all` (default): checking a branch checks its descendants, a branch is checked
  when all its children are and indeterminate when some are; every fully checked
  item is reported.
- `leaf`: the same cascade, but only checked leaves are reported.
- `independent`: no cascade; every item is checked on its own.

Disabled items keep their state. A value in `checked` that no rendered item
carries (for example a child of a branch that has not loaded) is kept.

```tsx
function CheckboxDemo() {
  const [checked, setChecked] = React.useState(['economy']);
  const [strategy, setStrategy] = React.useState('all');

  const Node = ({ value, label, disabled, children }) => (
    <TreeView.Item value={value} disabled={disabled}>
      <TreeView.ItemContent>
        <TreeView.ItemLabel>{label}</TreeView.ItemLabel>
      </TreeView.ItemContent>
      {children && <TreeView.Group>{children}</TreeView.Group>}
    </TreeView.Item>
  );

  return (
    <div style={{ width: 280 }}>
      <label>
        checkStrategy{' '}
        <select
          value={strategy}
          onChange={event => setStrategy(event.target.value)}
        >
          <option value="all">all</option>
          <option value="leaf">leaf</option>
          <option value="independent">independent</option>
        </select>
      </label>
      <TreeView
        aria-label="Cabins"
        type="light"
        checkable
        selectionMode="none"
        checkStrategy={strategy}
        defaultExpanded={['cabins', 'premium']}
        checked={checked}
        onCheckedChange={setChecked}
      >
        <Node value="cabins" label="All cabins">
          <Node value="premium" label="Premium">
            <Node value="first" label="First" />
            <Node value="business" label="Business" />
          </Node>
          <Node value="economy" label="Economy" />
          <Node value="crew-rest" label="Crew rest" disabled />
        </Node>
      </TreeView>
      <p>Checked: {checked.join(', ') || 'none'}</p>
    </div>
  );
}

render(<CheckboxDemo />);
```

## Lazy loading

Mark an item with `hasChildren` while its children are not loaded. Expanding it
calls `onLoadChildren(value)`; while the returned promise is pending the caret
turns into a spinner and the item is `aria-busy`. Render the children when they
arrive. If the promise rejects the branch collapses, and expanding it again
retries.

```tsx
function LazyDemo() {
  const [children, setChildren] = React.useState({});

  const load = value =>
    new Promise(resolve => setTimeout(resolve, 900)).then(() =>
      setChildren(current => ({
        ...current,
        [value]: [value + '-1', value + '-2'],
      })),
    );

  const Remote = ({ value, label }) => (
    <TreeView.Item
      value={value}
      hasChildren={children[value] ? undefined : true}
    >
      <TreeView.ItemContent>
        <TreeView.ItemIcon>
          <FolderCopyIconOutlinedRounded />
        </TreeView.ItemIcon>
        <TreeView.ItemLabel>{label}</TreeView.ItemLabel>
      </TreeView.ItemContent>
      {children[value] && (
        <TreeView.Group>
          {children[value].map(child => (
            <TreeView.Item key={child} value={child}>
              <TreeView.ItemContent>
                <TreeView.ItemIcon>
                  <FileIconOutlinedRounded />
                </TreeView.ItemIcon>
                <TreeView.ItemLabel>{child}</TreeView.ItemLabel>
              </TreeView.ItemContent>
            </TreeView.Item>
          ))}
        </TreeView.Group>
      )}
    </TreeView.Item>
  );

  return (
    <TreeView
      aria-label="Remote folders"
      type="divided"
      onLoadChildren={load}
      style={{ width: 240 }}
    >
      <Remote value="archive" label="Archive" />
      <Remote value="shared" label="Shared" />
    </TreeView>
  );
}

render(<LazyDemo />);
```

## Accessibility & Keyboard

- The root is a `role="tree"` list and every item a focusable `role="treeitem"`
  with `aria-level`, `aria-expanded` (branches), `aria-selected`, `aria-checked`
  (`mixed` when indeterminate) and `aria-disabled`. Only one item is in the tab
  sequence (the last focused, else the selected, else the first).
- The caret, the checkbox and `TreeView.ItemIcon` are decorative; their state is
  announced by the item.
- Disabled items are skipped by the keyboard.

| Key                        | Action                                                      |
| -------------------------- | ----------------------------------------------------------- |
| `ArrowDown` / `ArrowUp`    | Moves to the next / previous visible item                   |
| `ArrowRight`               | Expands a closed branch, or moves to its first child        |
| `ArrowLeft`                | Collapses an open branch, or moves to the parent            |
| `Home` / `End`             | Moves to the first / last visible item                      |
| `Enter`                    | Presses the item (as a click on its row)                    |
| `Space`                    | Toggles the checkbox (`checkable`), otherwise the selection |
| `*`                        | Expands every sibling branch                                |
| Characters                 | Moves to the next item whose text starts with them          |
| `Shift` + `ArrowDown`/`Up` | Moves and adds the item to the selection (`multiple`)       |
| `Ctrl` / `Cmd` + `A`       | Selects every visible item (`multiple`)                     |

## API Reference

### TreeView

#### Props

| Name              | Type                                                         | Default  | Description                                                                                                                      |
| ----------------- | ------------------------------------------------------------ | -------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `children`        | `React.ReactNode`                                            | -        |                                                                                                                                  |
| `size`            | `TreeViewSize`                                               | 'base'   | Row density. Emitted as `data-size`.                                                                                             |
| `type`            | `TreeViewType`                                               | 'basic'  | Container treatment. Emitted as `data-type`.                                                                                     |
| `showPointer`     | `boolean`                                                    | true     | Marks selected items with the brand pointer bar at their start edge. Emitted as `data-pointer`.                                  |
| `classNames`      | `Partial<Record<"root", string>>`                            | -        | Per-slot class name overrides.                                                                                                   |
| `slotProps`       | `Partial<Record<"root", React.HTMLAttributes<HTMLElement>>>` | -        | Per-slot HTML attribute overrides.                                                                                               |
| `defaultChecked`  | `string[]`                                                   | []       | Checked item values for uncontrolled usage. With a cascading `checkStrategy`, a listed branch checks all its descendants.        |
| `defaultValue`    | `string[]`                                                   | []       | Selected item values for uncontrolled usage.                                                                                     |
| `value`           | `string[]`                                                   | -        | Controlled list of selected item values.                                                                                         |
| `disabled`        | `boolean`                                                    | false    | Disables every item.                                                                                                             |
| `checked`         | `string[]`                                                   | -        | Controlled list of checked item values (with `checkable`).                                                                       |
| `expanded`        | `string[]`                                                   | -        | Controlled list of expanded item values.                                                                                         |
| `defaultExpanded` | `string[]`                                                   | []       | Expanded item values for uncontrolled usage.                                                                                     |
| `selectionMode`   | `TreeSelectionMode`                                          | 'single' | How pressing an item changes the selection.                                                                                      |
| `checkable`       | `boolean`                                                    | false    | Gives every item a checkbox state (`aria-checked`). Space toggles it, and with `selectionMode="none"` so does pressing the item. |
| `checkStrategy`   | `TreeCheckStrategy`                                          | 'all'    | How checkbox state propagates and which values are reported.                                                                     |
| `toggleTrigger`   | `TreeToggleTrigger`                                          | 'item'   | What expands a branch on press.                                                                                                  |
| `className`       | `string`                                                     | -        |                                                                                                                                  |

#### Events

| Name               | Type                                          | Default | Description                                                                                                                                                                                                                                                                      |
| ------------------ | --------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `onValueChange`    | `(value: string[]) => void`                   | -       | Called when the selection changes.                                                                                                                                                                                                                                               |
| `onExpandedChange` | `(expanded: string[]) => void`                | -       | Called when a branch expands or collapses.                                                                                                                                                                                                                                       |
| `onCheckedChange`  | `(checked: string[]) => void`                 | -       | Called when the checked items change.                                                                                                                                                                                                                                            |
| `onLoadChildren`   | `(value: string) => void \| Promise<unknown>` | -       | Called when a branch declared with `hasChildren` but rendering no items is expanded, so its children can be fetched. While a returned promise is pending the item is busy (`aria-busy`, `data-loading`); if it rejects the branch collapses again so the next expansion retries. |

#### Data attributes

| Attribute          | Applied when                | Purpose                                                |
| ------------------ | --------------------------- | ------------------------------------------------------ |
| `data-slot="root"` | Always                      | Stable selector for wrapper styling on the root slot.  |
| `data-size`        | Always                      | Reflects `size`; sets row padding, text and icon size. |
| `data-type`        | Always                      | Reflects `type` (container treatment).                 |
| `data-pointer`     | When `showPointer` is true. | Selected rows draw the brand bar.                      |
| `data-disabled`    | When `disabled` is true.    | Every item is disabled. Emitted by Spar.               |

### TreeView.Item

#### Props

| Name          | Type                                                         | Default | Description                                                                                                                     |
| ------------- | ------------------------------------------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `children`    | `React.ReactNode`                                            | -       |                                                                                                                                 |
| `classNames`  | `Partial<Record<"root", string>>`                            | -       | Per-slot class name overrides.                                                                                                  |
| `slotProps`   | `Partial<Record<"root", React.HTMLAttributes<HTMLElement>>>` | -       | Per-slot HTML attribute overrides.                                                                                              |
| `value`       | `string`                                                     | -       | Unique value identifying the item in the tree.                                                                                  |
| `disabled`    | `boolean`                                                    | false   | Disables the item and its descendants.                                                                                          |
| `textValue`   | `string`                                                     | -       | Text used by type-ahead. Defaults to the item's text content.                                                                   |
| `hasChildren` | `boolean`                                                    | -       | Declares the item a branch before its children are rendered (lazy loading). `false` makes it a leaf even if it renders a group. |
| `className`   | `string`                                                     | -       |                                                                                                                                 |

#### Data attributes

| Attribute            | Applied when                              | Purpose                                                |
| -------------------- | ----------------------------------------- | ------------------------------------------------------ |
| `data-slot="root"`   | Always                                    | Stable selector for wrapper styling on the root slot.  |
| `data-state`         | On branches.                              | `open` while expanded, else `closed`. Emitted by Spar. |
| `data-selected`      | When selected.                            | Selected row treatment. Emitted by Spar.               |
| `data-checked`       | When checked (checkable trees).           | Emitted by Spar.                                       |
| `data-indeterminate` | When some descendants are checked.        | Emitted by Spar.                                       |
| `data-disabled`      | When the item or an ancestor is disabled. | Emitted by Spar.                                       |
| `data-loading`       | While `onLoadChildren` is pending.        | Shows the spinner. Emitted by Spar.                    |

### TreeView.ItemContent

#### Data attributes

| Attribute          | Applied when               | Purpose                                               |
| ------------------ | -------------------------- | ----------------------------------------------------- |
| `data-slot="root"` | Always                     | Stable selector for wrapper styling on the root slot. |
| `data-disabled`    | When the item is disabled. | Emitted by Spar.                                      |

### TreeView.ItemIcon

#### Data attributes

| Attribute          | Applied when | Purpose                                               |
| ------------------ | ------------ | ----------------------------------------------------- |
| `data-slot="root"` | Always       | Stable selector for wrapper styling on the root slot. |

### TreeView.ItemLabel

#### Data attributes

| Attribute          | Applied when | Purpose                                               |
| ------------------ | ------------ | ----------------------------------------------------- |
| `data-slot="root"` | Always       | Stable selector for wrapper styling on the root slot. |

### TreeView.Group

#### Data attributes

| Attribute          | Applied when | Purpose                                                                             |
| ------------------ | ------------ | ----------------------------------------------------------------------------------- |
| `data-slot="root"` | Always       | Stable selector for wrapper styling on the root slot.                               |
| `data-state`       | Always       | `open` while the parent is expanded, else `closed` (and `hidden`). Emitted by Spar. |

### Type Definitions

| Name                      | Definition                                                                                                                                          |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `TreeViewSize`            | `'small' \| 'base' \| 'large'`                                                                                                                      |
| `TreeViewType`            | `'basic' \| 'divided' \| 'light'`                                                                                                                   |
| `TreeSelectionMode`       | `'single' \| 'multiple' \| 'none'`                                                                                                                  |
| `TreeCheckStrategy`       | `'all' \| 'leaf' \| 'independent'`                                                                                                                  |
| `TreeToggleTrigger`       | `'item' \| 'icon'`                                                                                                                                  |
| `TreeItemRenderProps`     | `{ isBranch: boolean; isExpanded: boolean; isSelected: boolean; isLoading: boolean; checkedState: CheckedState; disabled: boolean; level: number }` |
| `TreeViewItemContentSlot` | `'root' \| 'indicator' \| 'spinner' \| 'checkbox' \| 'checkboxIcon'`                                                                                |
