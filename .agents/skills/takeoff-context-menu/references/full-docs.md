# ContextMenu

`ContextMenu` opens an action menu where the user right-clicks, holds a touch,
or presses Shift+F10 / the ContextMenu key inside an area. It shares everything
else with [Dropdown](/docs/components/dropdown): the same keyboard model, the
same item parts and the same look. Behavior comes from the headless Spar
`ContextMenu` primitive.

## Usage

```tsx
import { ContextMenu } from '@takeoff-ui/react-spar';
```

```tsx
<ContextMenu>
  <ContextMenu.Trigger />
  <ContextMenu.Content>
    <ContextMenu.Group>
      <ContextMenu.Label />
      <ContextMenu.Item />
    </ContextMenu.Group>
    <ContextMenu.Separator />
    <ContextMenu.Viewport>
      <ContextMenu.Item />
    </ContextMenu.Viewport>
  </ContextMenu.Content>
</ContextMenu>
```

`ContextMenu.Item`, `.Group`, `.Label`, `.Separator` and `.Viewport` **are**
`Dropdown.Item`, `.Group`, `.Label`, `.Separator` and `.Viewport`: their props,
classes (`tk-dropdown-*`) and provider theme keys (`DropdownItem`, …) are
shared, so see the [Dropdown API](/docs/components/dropdown#api-reference) for
them.

## Playground

```tsx
function PlaygroundDemo() {
  const [last, setLast] = React.useState('nothing yet');

  return (
    <div className="flex flex-col gap-3">
      <ContextMenu>
        <ContextMenu.Trigger className="grid h-40 place-items-center rounded-xl border border-dashed text-sm">
          Right-click or long-press here
        </ContextMenu.Trigger>
        <ContextMenu.Content aria-label="Booking actions">
          <ContextMenu.Item onSelect={() => setLast('Copy PNR')}>
            <CopyIconOutlinedRounded /> Copy PNR
          </ContextMenu.Item>
          <ContextMenu.Item onSelect={() => setLast('Share')}>
            <ActionShareIconOutlinedRounded /> Share
          </ContextMenu.Item>
          <ContextMenu.Separator />
          <ContextMenu.Item onSelect={() => setLast('Cancel booking')}>
            <BinIconOutlinedRounded /> Cancel booking
          </ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu>
      <p className="text-sm">Last action: {last}</p>
    </div>
  );
}

render(<PlaygroundDemo />);
```

## Groups, disabled items and long lists

Group items under a `ContextMenu.Label`, disable the ones that do not apply, and
wrap a long list in `ContextMenu.Viewport` to bound its height.

```tsx
function GroupsDemo() {
  return (
    <ContextMenu>
      <ContextMenu.Trigger className="grid h-40 place-items-center rounded-xl border border-dashed text-sm">
        Right-click for grouped actions
      </ContextMenu.Trigger>
      <ContextMenu.Content aria-label="Seat actions">
        <ContextMenu.Group>
          <ContextMenu.Label>Seat</ContextMenu.Label>
          <ContextMenu.Item>Select seat</ContextMenu.Item>
          <ContextMenu.Item disabled>Upgrade (sold out)</ContextMenu.Item>
        </ContextMenu.Group>
        <ContextMenu.Group>
          <ContextMenu.Label>Passenger</ContextMenu.Label>
          <ContextMenu.Viewport>
            {[
              'Assign to Ada',
              'Assign to Can',
              'Assign to Deniz',
              'Assign to Ece',
              'Assign to Mert',
              'Assign to Selin',
              'Assign to Zeynep',
            ].map(label => (
              <ContextMenu.Item key={label}>{label}</ContextMenu.Item>
            ))}
          </ContextMenu.Viewport>
        </ContextMenu.Group>
      </ContextMenu.Content>
    </ContextMenu>
  );
}

render(<GroupsDemo />);
```

## Sizes

```tsx
function SizesDemo() {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {['small', 'base', 'large'].map(size => (
        <ContextMenu key={size} size={size}>
          <ContextMenu.Trigger className="grid h-24 place-items-center rounded-xl border border-dashed text-sm">
            {size}
          </ContextMenu.Trigger>
          <ContextMenu.Content aria-label={size + ' menu'}>
            <ContextMenu.Item>Copy</ContextMenu.Item>
            <ContextMenu.Item>Share</ContextMenu.Item>
          </ContextMenu.Content>
        </ContextMenu>
      ))}
    </div>
  );
}

render(<SizesDemo />);
```

## Keyboard opening

Shift+F10 or the ContextMenu key opens the menu from any focused element inside
the area, beside that element, with the first item highlighted. Give an area
with no control of its own `tabIndex={0}` and an `aria-label` so keyboard users
can reach it.

```tsx
function KeyboardDemo() {
  return (
    <ContextMenu>
      <ContextMenu.Trigger className="flex flex-wrap gap-2">
        {['TK 1981', 'TK 2140', 'TK 0033'].map(flight => (
          <button
            key={flight}
            type="button"
            className="rounded-lg border px-3 py-2 text-sm"
          >
            {flight}
          </button>
        ))}
      </ContextMenu.Trigger>
      <ContextMenu.Content aria-label="Flight actions">
        <ContextMenu.Item>Track flight</ContextMenu.Item>
        <ContextMenu.Item>Add to calendar</ContextMenu.Item>
      </ContextMenu.Content>
    </ContextMenu>
  );
}

render(<KeyboardDemo />);
```

## Controlled

`open` / `onOpenChange` control the menu. Opening it through `open` without a
gesture places it by the area.

```tsx
function ControlledDemo() {
  const [open, setOpen] = React.useState(false);

  return (
    <div className="flex flex-col gap-3">
      <ContextMenu open={open} onOpenChange={setOpen}>
        <ContextMenu.Trigger className="grid h-32 place-items-center rounded-xl border border-dashed text-sm">
          Right-click here
        </ContextMenu.Trigger>
        <ContextMenu.Content aria-label="Actions">
          <ContextMenu.Item>Rename</ContextMenu.Item>
          <ContextMenu.Item>Duplicate</ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu>
      <p className="text-sm">Open: {String(open)}</p>
    </div>
  );
}

render(<ControlledDemo />);
```

## Accessibility & Keyboard

- The area gets no role: it is your content. A right-click is a convention, so
  keep every action reachable another way too (a row's own button, a toolbar).
- The panel is `role="menu"`. There is no trigger to label it, so name it with
  `aria-label` on `ContextMenu.Content`.
- Opening with the pointer focuses the panel without highlighting an item; the
  first arrow key highlights one. Closing returns focus to the element that had
  it before the menu opened.
- A touch or pen press held still for 500 ms opens the menu (iOS fires no
  `contextmenu` event); the area sets `-webkit-touch-callout: none` so iOS shows
  no callout of its own.
- `disabled` on the root stops the area from opening the menu and leaves the
  browser's own menu in place.

| Key                     | Behavior                                                        |
| ----------------------- | --------------------------------------------------------------- |
| Shift+F10 / ContextMenu | Open from focus inside the area; highlight the first item.      |
| ↓ / ↑                   | Next / previous enabled item; wraps.                            |
| Home / End              | First / last enabled item.                                      |
| Enter / Space           | Select the highlighted item.                                    |
| Esc                     | Close and return focus.                                         |
| Tab                     | Kept inside a modal menu (the default); closes a non-modal one. |
| Characters              | Typeahead to the matching item.                                 |

:::info Consumer event handlers are composed with Spar's

An `onContextMenu`, `onPointerDown` or `onKeyDown` on `ContextMenu.Trigger` runs
_before_ the built-in handler. Call `event.preventDefault()` in it to keep the
menu closed for that event — for example to let the browser's own menu through
on a text selection.

:::

## API Reference

### ContextMenu {#context-menu}

See
[Spar ContextMenu docs](https://v2.takeoffui.com/headless/docs/Components/ContextMenu)
for primitive behavior.

#### Props {#context-menu-props}

| Name          | Type              | Default | Description                                                                                                                                                      |
| ------------- | ----------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| children      | `React.ReactNode` | -       | Component content                                                                                                                                                |
| size          | `ContextMenuSize` | 'base'  | Size scale for the menu content and items.                                                                                                                       |
| id            | `string`          | -       | Custom base ID for ARIA relationships. If not provided, one will be generated automatically. Sub-element IDs are derived as `${id}-trigger` and `${id}-content`. |
| disabled      | `boolean`         | false   | Disables all dropdown menu triggers (prevents opening)                                                                                                           |
| open          | `boolean`         | -       | Controlled open state                                                                                                                                            |
| defaultOpen   | `boolean`         | false   | Uncontrolled default open state                                                                                                                                  |
| modal         | `boolean`         | true    | Whether menu is modal (focus trapped)                                                                                                                            |
| closeOnSelect | `boolean`         | true    | Whether to close the menu after an item is selected                                                                                                              |

#### Events {#context-menu-events}

| Name         | Type                      | Default | Description                      |
| ------------ | ------------------------- | ------- | -------------------------------- |
| onOpenChange | `(open: boolean) => void` | -       | Callback when open state changes |

### ContextMenu.Trigger {#context-menu-trigger}

#### Data attributes {#context-menu-trigger-data-attributes}

| Attribute        | Applied when                         | Purpose                                                        |
| ---------------- | ------------------------------------ | -------------------------------------------------------------- |
| data-slot="root" | Always                               | Stable selector for wrapper styling on the root slot.          |
| data-state       | Always                               | `open` while the menu is open, else `closed`. Emitted by Spar. |
| data-disabled    | When `disabled` is true on the root. | The area does not open the menu. Emitted by Spar.              |

### ContextMenu.Content {#context-menu-content}

#### Props {#context-menu-content-props}

| Name       | Type                                                         | Default       | Description                                                                |
| ---------- | ------------------------------------------------------------ | ------------- | -------------------------------------------------------------------------- |
| children   | `React.ReactNode`                                            | -             |                                                                            |
| classNames | `Partial<Record<"root", string>>`                            | -             | Per-slot class name overrides.                                             |
| slotProps  | `Partial<Record<"root", React.HTMLAttributes<HTMLElement>>>` | -             | Per-slot HTML attribute overrides.                                         |
| side       | `Side`                                                       | 'right'       | Side of the anchor point the panel opens on                                |
| align      | `Align`                                                      | 'start'       | Alignment against the anchor point                                         |
| container  | `HTMLElement \| null`                                        | document.body | Portal container element. Content is portaled to document.body by default. |
| sideOffset | `number`                                                     | 2             | Distance in pixels between the panel and the anchor point                  |
| className  | `string`                                                     | -             |                                                                            |

#### Events {#context-menu-content-events}

| Name                 | Type                             | Default | Description                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| -------------------- | -------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| onEscapeKeyDown      | `(event: KeyboardEvent) => void` | -       | Fired when Escape is pressed while the menu is open, before the menu acts on the key. Receives the native keyboard event; call `preventDefault()` on it to keep the menu open.                                                                                                                                                                                                                                                                          |
| onPointerDownOutside | `(event: PointerEvent) => void`  | -       | Fired on a pointer press outside the menu and its trigger, before the menu closes. Call `preventDefault()` on the event to keep the menu open.                                                                                                                                                                                                                                                                                                          |
| onFocusOutside       | `(event: FocusEvent) => void`    | -       | Fired when focus moves outside the menu and its trigger. Receives a cancelable `focusoutside` `FocusEvent` dispatched on the newly focused element (native `focusin` is not cancelable); `event.target` is the element that received focus. A non-modal menu closes afterwards — call `preventDefault()` to keep it open. A modal menu (the default) stays open and pulls focus back to its first item — `preventDefault()` skips that focus recapture. |

#### Data attributes {#context-menu-content-data-attributes}

| Attribute        | Applied when | Purpose                                                                                         |
| ---------------- | ------------ | ----------------------------------------------------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot.                                           |
| data-size        | Always       | Reflects the resolved `ContextMenu.size` for menu item sizing.                                  |
| data-side        | Always       | The side of the anchor point the panel was placed on after collision handling. Emitted by Spar. |

### Type Definitions {#context-menu-type-definitions}

| Name            | Definition                               |
| --------------- | ---------------------------------------- |
| ContextMenuSize | `'small' \| 'base' \| 'large'`           |
| Side            | `'top' \| 'right' \| 'bottom' \| 'left'` |
| Align           | `'start' \| 'center' \| 'end'`           |

## When to use

secondary actions on an object the user points at (a file, a row, a card, a
canvas). Not this — a menu opened by clicking a button is `Dropdown`; a primary
action needs a visible control. Keep every context-menu action reachable another
way too: right-click is a convention, not a visible affordance.
