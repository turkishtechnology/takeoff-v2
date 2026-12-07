---
name: takeoff-splitter
description:
  'Build a Splitter (resizable panels / split view / split pane: panels side by
  side or stacked with draggable handles, min / max sizes, collapsible panels
  and keyboard resizing) — the Splitter from @takeoff-ui/react-spar (Takeoff UI
  / Spar React). Trigger when adding a resizable sidebar or inspector, a split
  editor / preview layout, a master-detail pane, nested split layouts, or a
  panel that collapses from a drag handle. Use this skill WHENEVER building,
  adding, importing, styling, or fixing a Splitter in a React app that uses
  @takeoff-ui/react-spar / Takeoff / Spar. Not for app-shell side navigation —
  use Sidebar; not for a static line between sections — use Divider.'
---

# Splitter — @takeoff-ui/react-spar

`Splitter` lays out panels side by side or stacked with a drag handle between
each pair. Behavior — sizes, pointer and keyboard resizing, min / max limits,
collapsing and the window-splitter ARIA — is Spar's `Splitter`; the look follows
the Takeoff design.

**When to use:** resizable panels the user can drag apart — a resizable sidebar
or inspector, an editor beside its preview, a master-detail split. Not this —
app navigation with a collapsible rail is `Sidebar`; a fixed line between
sections is `Divider`.

## Setup

Requires the Takeoff provider + token CSS mounted once at the app root (see the
`takeoff-ui` skill or the installation docs). Then import:

```tsx
import { Splitter } from '@takeoff-ui/react-spar';
```

## Compound parts

- `Splitter` — root flex row / column filling its container (`width` and
  `height` `100%`). Holds `orientation`, `type`, the sizes and `labels`.
- `Splitter.Panel` — one panel; `minSize`, `maxSize` (percent), `collapsible`.
- `Splitter.Handle` — the handle between two panels: a focusable
  `role="separator"` with a marker or pill, plus chevron collapse buttons when a
  neighbouring panel is `collapsible`. Always place one between two panels.

## Basic usage

```tsx
<div style={{ height: 320 }}>
  <Splitter defaultSizes={[30, 70]}>
    <Splitter.Panel minSize={20}>Sidebar</Splitter.Panel>
    <Splitter.Handle />
    <Splitter.Panel minSize={30}>Content</Splitter.Panel>
  </Splitter>
</div>
```

The splitter fills its parent: give the parent a height for a vertical splitter,
or when the panels have no content height of their own.

## Examples

### Stacked, divided look

```tsx
<Splitter orientation="vertical" type="divided">
  <Splitter.Panel>Editor</Splitter.Panel>
  <Splitter.Handle />
  <Splitter.Panel>Console</Splitter.Panel>
</Splitter>
```

### Collapsible side panels

```tsx
<Splitter defaultSizes={[25, 50, 25]}>
  <Splitter.Panel minSize={15} collapsible>
    Files
  </Splitter.Panel>
  <Splitter.Handle aria-label="Resize the file list" />
  <Splitter.Panel minSize={20}>Editor</Splitter.Panel>
  <Splitter.Handle aria-label="Resize the inspector" />
  <Splitter.Panel minSize={15} collapsible>
    Inspector
  </Splitter.Panel>
</Splitter>
```

### Nested, with a fixed handle

```tsx
<Splitter type="divided">
  <Splitter.Panel minSize={20}>Navigation</Splitter.Panel>
  <Splitter.Handle />
  <Splitter.Panel>
    <Splitter orientation="vertical" type="divided">
      <Splitter.Panel>Details</Splitter.Panel>
      <Splitter.Handle disabled />
      <Splitter.Panel>Activity</Splitter.Panel>
    </Splitter>
  </Splitter.Panel>
</Splitter>
```

### Controlled sizes

```tsx
const [sizes, setSizes] = useState([25, 75]);

<Splitter sizes={sizes} onSizesChange={setSizes}>
  <Splitter.Panel minSize={10}>Sidebar</Splitter.Panel>
  <Splitter.Handle />
  <Splitter.Panel>Content</Splitter.Panel>
</Splitter>;
```

## Key props

### `Splitter` (root)

| Prop            | Type                         | Default        | Notes                                                |
| --------------- | ---------------------------- | -------------- | ---------------------------------------------------- |
| `orientation`   | `'horizontal' \| 'vertical'` | `'horizontal'` | `horizontal` = side by side (vertical handle lines). |
| `type`          | `'basic' \| 'divided'`       | `'basic'`      | 2px line + marker, or 1px line + pill with a grip.   |
| `defaultSizes`  | `number[]`                   | equal shares   | Percent, one per panel; an invalid list is ignored.  |
| `sizes`         | `number[]`                   | -              | Controlled sizes.                                    |
| `onSizesChange` | `(sizes: number[]) => void`  | -              | Every drag move, key press and collapse / expand.    |
| `disabled`      | `boolean`                    | `false`        | Fixes every handle.                                  |
| `labels`        | `Partial<SplitterLabels>`    | English        | Handle and collapse-button names.                    |

### Parts

| Part              | Prop                                | Notes                                              |
| ----------------- | ----------------------------------- | -------------------------------------------------- |
| `Splitter.Panel`  | `minSize`, `maxSize`, `collapsible` | Percent; `collapsible` folds to 0, restores later. |
| `Splitter.Handle` | `disabled`, `aria-label`            | `aria-label` beats `labels.handle`.                |

Full props, events, data attributes & type definitions: see
`references/full-docs.md`.

## Accessibility

- Each handle holds a `role="separator"` with `aria-valuenow` (the previous
  panel's size), `aria-valuemin` / `aria-valuemax` and `aria-controls`. Name
  handles after what they resize when there is more than one.
- Arrow keys move a handle 10%, Home / End to its limits, Enter collapses or
  restores a collapsible neighbour. The chevron buttons stay out of the tab
  order since the keys do the same.
- A disabled handle is not focusable.

## Reference

- Full component docs (Copy page): `references/full-docs.md`
- Live docs: https://v2.takeoffui.com/docs/components/splitter
- Source: `packages/react-spar/src/components/splitter/`
- Spar primitive: https://v2.takeoffui.com/headless/docs/Components/Splitter
