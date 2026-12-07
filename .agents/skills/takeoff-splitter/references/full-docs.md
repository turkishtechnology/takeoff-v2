<!-- prettier-ignore-start -->

<!-- prettier-ignore-end -->

# Splitter

`Splitter` lays out panels side by side or stacked, with a drag handle between
each pair. Dragging a handle, or moving it with the keyboard, resizes the two
panels next to it. Panels can have a minimum and a maximum size, and a
collapsible panel can be folded away entirely.

## Usage

```tsx
import { Splitter } from '@takeoff-ui/react-spar';
```

```tsx
<Splitter>
  <Splitter.Panel />
  <Splitter.Handle />
  <Splitter.Panel />
</Splitter>
```

Sizes are percentages of the splitter, one per panel, summing to 100. Give the
splitter a size: it fills its container (`width` and `height` `100%`), so a
vertical splitter needs a parent with a height.

## Playground

```tsx
const frame = {
  height: 320,
  border: '1px solid var(--border-light)',
  borderRadius: 16,
  background: 'var(--background-lightest)',
  overflow: 'hidden',
};

function Section({ children }) {
  return (
    <div className="flex h-full items-center justify-center">
      <Badge variant="info" appearance="filledLight">
        {children}
      </Badge>
    </div>
  );
}

function PlaygroundDemo() {
  return (
    <div className="w-full" style={frame}>
      <Splitter type="divided">
        <Splitter.Panel minSize={20} collapsible>
          <Section>Section 1</Section>
        </Splitter.Panel>
        <Splitter.Handle />
        <Splitter.Panel minSize={30}>
          <Section>Section 2</Section>
        </Splitter.Panel>
      </Splitter>
    </div>
  );
}

render(<PlaygroundDemo />);
```

## Orientation

`orientation="horizontal"` (the default) places the panels side by side with
vertical handles; `orientation="vertical"` stacks them with horizontal handles.
In the Figma library these are the _vertical_ and _horizontal_ splitters, named
after the line.

```tsx
<div className="grid w-full gap-6">
  {['horizontal', 'vertical'].map(orientation => (
    <div
      key={orientation}
      style={{
        height: 240,
        border: '1px solid var(--border-light)',
        borderRadius: 16,
        background: 'var(--background-lightest)',
        overflow: 'hidden',
      }}
    >
      <Splitter orientation={orientation}>
        <Splitter.Panel className="flex items-center justify-center">
          <Badge variant="info" appearance="filledLight">
            Section 1
          </Badge>
        </Splitter.Panel>
        <Splitter.Handle />
        <Splitter.Panel className="flex items-center justify-center">
          <Badge variant="info" appearance="filledLight">
            Section 2
          </Badge>
        </Splitter.Panel>
      </Splitter>
    </div>
  ))}
</div>
```

## Type

`type` sets the look of every handle: `basic` (the default) is a 2px line with a
short marker; `divided` is a 1px line with a pill that shows a grip on hover and
while dragging. Hover a handle, and drag it, to see its states.

```tsx
<div className="grid w-full gap-6 md:grid-cols-2">
  {['basic', 'divided'].map(type => (
    <div
      key={type}
      style={{
        height: 200,
        border: '1px solid var(--border-light)',
        borderRadius: 16,
        background: 'var(--background-lightest)',
        overflow: 'hidden',
      }}
    >
      <Splitter type={type}>
        <Splitter.Panel className="flex items-center justify-center">
          {type}
        </Splitter.Panel>
        <Splitter.Handle />
        <Splitter.Panel />
      </Splitter>
    </div>
  ))}
</div>
```

## Sizes and limits

`defaultSizes` sets the starting sizes; panels share the space equally without
it. `minSize` and `maxSize` on a panel (percentages, default `0` and `100`) stop
a handle from moving past them. A list that does not have one valid size per
panel is ignored, and the panels share the space equally.

## Collapsible panels

A `collapsible` panel can shrink to 0: drag the handle past half its `minSize`,
press Enter, Home or End on the handle, or use the chevron buttons that appear
beside the line. Expanding brings the panel back to the size it had before. A
collapsed panel carries `data-collapsed`.

```tsx
<div
  className="w-full"
  style={{
    height: 240,
    border: '1px solid var(--border-light)',
    borderRadius: 16,
    background: 'var(--background-lightest)',
    overflow: 'hidden',
  }}
>
  <Splitter defaultSizes={[30, 40, 30]}>
    <Splitter.Panel
      minSize={15}
      collapsible
      className="flex items-center justify-center"
    >
      <Badge variant="info" appearance="filledLight">
        Collapsible
      </Badge>
    </Splitter.Panel>
    <Splitter.Handle aria-label="Resize the left panel" />
    <Splitter.Panel minSize={20} className="flex items-center justify-center">
      <Badge variant="info" appearance="filledLight">
        Content
      </Badge>
    </Splitter.Panel>
    <Splitter.Handle aria-label="Resize the right panel" />
    <Splitter.Panel
      minSize={15}
      collapsible
      className="flex items-center justify-center"
    >
      <Badge variant="info" appearance="filledLight">
        Collapsible
      </Badge>
    </Splitter.Panel>
  </Splitter>
</div>
```

## Nested and disabled

A splitter inside a panel splits it again along the other axis. `disabled` on a
`Splitter.Handle` (or on the root, for every handle) keeps its panels at a fixed
size; here the stacked sections cannot be resized.

```tsx
<div
  className="w-full"
  style={{
    height: 320,
    border: '1px solid var(--border-light)',
    borderRadius: 16,
    background: 'var(--background-lightest)',
    overflow: 'hidden',
  }}
>
  <Splitter type="divided">
    <Splitter.Panel minSize={20} className="flex items-center justify-center">
      <Badge variant="info" appearance="filledLight">
        Section 1
      </Badge>
    </Splitter.Panel>
    <Splitter.Handle />
    <Splitter.Panel>
      <Splitter type="divided" orientation="vertical">
        <Splitter.Panel className="flex items-center justify-center">
          <Badge variant="info" appearance="filledLight">
            Section 2
          </Badge>
        </Splitter.Panel>
        <Splitter.Handle disabled />
        <Splitter.Panel className="flex items-center justify-center">
          <Badge variant="info" appearance="filledLight">
            Section 3
          </Badge>
        </Splitter.Panel>
      </Splitter>
    </Splitter.Panel>
  </Splitter>
</div>
```

## Controlled

`sizes` / `onSizesChange` are a controlled pair. `onSizesChange` fires on every
pointer move while dragging, on every key press and on every collapse button
press, with one size per panel.

```tsx
function ControlledDemo() {
  const [sizes, setSizes] = React.useState([25, 75]);

  return (
    <div className="grid w-full gap-3">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span>
          Sizes: {sizes.map(size => Math.round(size) + '%').join(' / ')}
        </span>
        {[25, 50, 75].map(size => (
          <button
            key={size}
            type="button"
            className="rounded-lg border px-2 py-1"
            onClick={() => setSizes([size, 100 - size])}
          >
            {size}%
          </button>
        ))}
      </div>
      <div
        style={{
          height: 200,
          border: '1px solid var(--border-light)',
          borderRadius: 16,
          background: 'var(--background-lightest)',
          overflow: 'hidden',
        }}
      >
        <Splitter sizes={sizes} onSizesChange={setSizes}>
          <Splitter.Panel
            minSize={10}
            className="flex items-center justify-center"
          >
            Sidebar
          </Splitter.Panel>
          <Splitter.Handle />
          <Splitter.Panel
            minSize={30}
            className="flex items-center justify-center"
          >
            Content
          </Splitter.Panel>
        </Splitter>
      </div>
    </div>
  );
}

render(<ControlledDemo />);
```

## Labels

`labels` names every handle's separator and the collapse buttons, merged per key
over provider `defaultProps.labels`. `aria-label` on a `Splitter.Handle` wins
over `labels.handle`, for example to name the panel it resizes.

```tsx
<div
  className="w-full"
  style={{
    height: 200,
    border: '1px solid var(--border-light)',
    borderRadius: 16,
    background: 'var(--background-lightest)',
    overflow: 'hidden',
  }}
>
  <Splitter
    labels={{
      handle: 'Panelleri yeniden boyutlandır',
      collapsePrevious: 'Önceki paneli daralt',
      expandPrevious: 'Önceki paneli genişlet',
    }}
  >
    <Splitter.Panel
      minSize={20}
      collapsible
      className="flex items-center justify-center"
    >
      Menü
    </Splitter.Panel>
    <Splitter.Handle />
    <Splitter.Panel className="flex items-center justify-center">
      İçerik
    </Splitter.Panel>
  </Splitter>
</div>
```

## Accessibility & Keyboard

- Each handle holds a focusable `role="separator"` (the WAI-ARIA window splitter
  pattern) named by `labels.handle` (`"Resize panels"`).
- `aria-valuenow` is the previous panel's size in percent, `aria-valuemin` /
  `aria-valuemax` how far the handle can move it (0 when the panel can
  collapse), and `aria-controls` points at the previous panel.
  `aria-orientation` is `vertical` for side-by-side panels.
- ArrowLeft / ArrowRight (side by side) or ArrowUp / ArrowDown (stacked) move
  the handle 10%; the left and right keys flip in a right-to-left layout.
- Home / End move it to its minimum / maximum, collapsing a collapsible panel.
- Enter collapses the previous panel, or restores it, when it is collapsible
  (otherwise the next panel).
- The collapse buttons are named by `labels` and stay out of the tab order,
  since the keys above do the same.
- A disabled handle is not focusable and carries `aria-disabled="true"`.

## API Reference

### Splitter {#splitter}

#### Props {#splitter-props}

| Name         | Type                                                         | Default      | Description                                                                                                                                                                      |
| ------------ | ------------------------------------------------------------ | ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| children     | `React.ReactNode`                                            | -            | Panels with a `Splitter.Handle` between each pair.                                                                                                                               |
| type         | `SplitterType`                                               | 'basic'      | Handle look, for every handle of this splitter. Emitted as `data-type` on the root and on each handle.                                                                           |
| labels       | `Partial<SplitterLabels>`                                    | -            | Per-key overrides of the user-facing strings, merged over provider `defaultProps.labels`.                                                                                        |
| classNames   | `Partial<Record<"root", string>>`                            | -            | Per-slot class name overrides.                                                                                                                                                   |
| slotProps    | `Partial<Record<"root", React.HTMLAttributes<HTMLElement>>>` | -            | Per-slot HTML attribute overrides.                                                                                                                                               |
| disabled     | `boolean`                                                    | false        | Disables every handle: no dragging, keys or collapse triggers.                                                                                                                   |
| orientation  | `Orientation`                                                | 'horizontal' | Layout axis. `horizontal` places the panels side by side with vertical handles; `vertical` stacks them with horizontal handles.                                                  |
| sizes        | `number[]`                                                   | -            | Controlled panel sizes in percent, one per panel in document order. They are scaled to sum to 100; a list that does not have one valid entry per panel shares the space equally. |
| defaultSizes | `number[]`                                                   | -            | Initial panel sizes for uncontrolled usage, with the same rules as `sizes`. Panels share the space equally when omitted.                                                         |
| className    | `string`                                                     | -            | Appends custom classes to the root slot of this part.                                                                                                                            |

#### Events {#splitter-events}

| Name          | Type                        | Default | Description                                                                                                                       |
| ------------- | --------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------- |
| onSizesChange | `(sizes: number[]) => void` | -       | Called with the new sizes whenever a drag, a key press or a collapse trigger changes them (on every pointer move while dragging). |

#### Data attributes {#splitter-data-attributes}

| Attribute        | Applied when             | Purpose                                                                      |
| ---------------- | ------------------------ | ---------------------------------------------------------------------------- |
| data-slot="root" | Always                   | Stable selector for wrapper styling on the root slot.                        |
| data-type        | Always                   | Reflects the resolved `type` (`basic` \| `divided`). Emitted by the wrapper. |
| data-orientation | Always                   | `horizontal` (side-by-side panels) or `vertical` (stacked). Emitted by Spar. |
| data-disabled    | When `disabled` is true. | Theme hook for a splitter whose handles are all disabled. Emitted by Spar.   |

### Splitter.Panel {#splitter-panel}

#### Props {#splitter-panel-props}

| Name        | Type                                                         | Default | Description                                                                                                                       |
| ----------- | ------------------------------------------------------------ | ------- | --------------------------------------------------------------------------------------------------------------------------------- |
| children    | `React.ReactNode`                                            | -       | The panel content.                                                                                                                |
| classNames  | `Partial<Record<"root", string>>`                            | -       | Per-slot class name overrides.                                                                                                    |
| slotProps   | `Partial<Record<"root", React.HTMLAttributes<HTMLElement>>>` | -       | Per-slot HTML attribute overrides.                                                                                                |
| id          | `string`                                                     | -       | Panel id, the target of the previous handle's `aria-controls`. Generated when omitted.                                            |
| collapsible | `boolean`                                                    | false   | Lets the panel collapse to 0: by dragging past half its `minSize`, by Home / End / Enter on the handle, or by a collapse trigger. |
| minSize     | `number`                                                     | 0       | Smallest size the panel can be resized to, in percent.                                                                            |
| maxSize     | `number`                                                     | 100     | Largest size the panel can be resized to, in percent.                                                                             |
| className   | `string`                                                     | -       | Appends custom classes to the root slot of this part.                                                                             |

#### Data attributes {#splitter-panel-data-attributes}

| Attribute        | Applied when                       | Purpose                                               |
| ---------------- | ---------------------------------- | ----------------------------------------------------- |
| data-slot="root" | Always                             | Stable selector for wrapper styling on the root slot. |
| data-collapsed   | While a collapsible panel is at 0. | Theme hook for a collapsed panel. Emitted by Spar.    |

### Splitter.Handle {#splitter-handle}

#### Props {#splitter-handle-props}

| Name       | Type                                                                     | Default         | Description                                                                                     |
| ---------- | ------------------------------------------------------------------------ | --------------- | ----------------------------------------------------------------------------------------------- |
| aria-label | `string`                                                                 | 'Resize panels' | Accessible name of the separator. Overrides `labels.handle`, e.g. to name the panel it resizes. |
| classNames | `Partial<Record<SplitterHandleSlot, string>>`                            | -               | Per-slot class name overrides.                                                                  |
| slotProps  | `Partial<Record<SplitterHandleSlot, React.HTMLAttributes<HTMLElement>>>` | -               | Per-slot HTML attribute overrides.                                                              |
| disabled   | `boolean`                                                                | false           | Disables this handle: no dragging, keys or collapse triggers.                                   |
| className  | `string`                                                                 | -               | Appends custom classes to the root slot of this part.                                           |

#### Data attributes {#splitter-handle-data-attributes}

| Attribute                   | Applied when                                 | Purpose                                                                      |
| --------------------------- | -------------------------------------------- | ---------------------------------------------------------------------------- |
| data-slot="root"            | Always                                       | Stable selector for wrapper styling on the root slot.                        |
| data-slot="separator"       | Always                                       | The `role="separator"` element: the line and its hit area.                   |
| data-slot="thumb"           | Always                                       | The marker (`basic`) or grip pill (`divided`) on the line.                   |
| data-slot="collapse-button" | While a neighbouring panel is `collapsible`. | The chevron buttons; each carries `data-direction` (`start` \| `end`).       |
| data-type                   | Always                                       | Reflects the resolved `type` (`basic` \| `divided`). Emitted by the wrapper. |
| data-orientation            | Always                                       | `horizontal` (side-by-side panels) or `vertical` (stacked). Emitted by Spar. |
| data-dragging               | While a pointer drags the handle.            | Theme hook for the drag state. Emitted by Spar.                              |
| data-disabled               | When the handle or the splitter is disabled. | Theme hook for the disabled state. Emitted by Spar.                          |

### Type Definitions {#splitter-type-definitions}

| Name               | Definition                                                                                                       |
| ------------------ | ---------------------------------------------------------------------------------------------------------------- |
| SplitterType       | `'basic' \| 'divided'`                                                                                           |
| SplitterLabels     | `{ handle: string; collapsePrevious: string; expandPrevious: string; collapseNext: string; expandNext: string }` |
| Orientation        | `'vertical' \| 'horizontal'`                                                                                     |
| SplitterHandleSlot | `'root' \| 'separator' \| 'thumb' \| 'collapseButton'`                                                           |

## When to use

resizable panels the user can drag apart — a resizable sidebar or inspector, an
editor beside its preview, a master-detail split. Not this — app navigation with
a collapsible rail is `Sidebar`; a fixed line between sections is `Divider`.
