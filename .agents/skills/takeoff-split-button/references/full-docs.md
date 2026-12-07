# SplitButton

`SplitButton` joins a main action to a menu toggle that opens related secondary
actions, so the most common choice is one click away and the alternatives stay
close without crowding the layout. The halves are drawn by
[Button](/docs/components/button) and the menu is
[Dropdown](/docs/components/dropdown)'s: same items, keyboard model and look.
Behavior comes from Spar's `Button` and `DropdownMenu` primitives.

## Usage

```tsx
import { SplitButton } from '@takeoff-ui/react-spar';
```

```tsx
<SplitButton>
  <SplitButton.Action />
  <SplitButton.Trigger />
  <SplitButton.Content>
    <SplitButton.Group>
      <SplitButton.Label />
      <SplitButton.Item />
    </SplitButton.Group>
    <SplitButton.Separator />
    <SplitButton.Viewport>
      <SplitButton.Item />
    </SplitButton.Viewport>
  </SplitButton.Content>
</SplitButton>
```

`SplitButton.Item`, `.Group`, `.Label`, `.Separator` and `.Viewport` **are**
`Dropdown.Item`, `.Group`, `.Label`, `.Separator` and `.Viewport`: their props,
classes (`tk-dropdown-*`) and provider theme keys (`DropdownItem`, …) are
shared, so see the [Dropdown API](/docs/components/dropdown#api-reference) for
them.

## Playground

```tsx
function PlaygroundDemo() {
  const [last, setLast] = React.useState('nothing yet');

  return (
    <div className="flex flex-col items-start gap-3">
      <SplitButton aria-label="Ticket actions">
        <SplitButton.Action
          startContent={<FlashIconOutlinedRounded />}
          onClick={() => setLast('Check in')}
        >
          Check in
        </SplitButton.Action>
        <SplitButton.Trigger />
        <SplitButton.Content>
          <SplitButton.Item onSelect={() => setLast('Download boarding pass')}>
            <ArrowDownloadIconOutlinedRounded /> Download boarding pass
          </SplitButton.Item>
          <SplitButton.Item onSelect={() => setLast('Email boarding pass')}>
            <MailIconOutlinedRounded /> Email boarding pass
          </SplitButton.Item>
          <SplitButton.Separator />
          <SplitButton.Item onSelect={() => setLast('Add to calendar')}>
            <CalendarIconOutlinedRounded /> Add to calendar
          </SplitButton.Item>
        </SplitButton.Content>
      </SplitButton>
      <p className="text-sm">Last action: {last}</p>
    </div>
  );
}

render(<PlaygroundDemo />);
```

## Combination types

`type` sets how the halves are combined: `basic` joins them with a divider line,
`divided` joins them with a small gap, and `relaxed` keeps two separate buttons
for a lighter look and clearer targets.

```tsx
function TypesDemo() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      {['basic', 'divided', 'relaxed'].map(type => (
        <SplitButton key={type} type={type} aria-label={type + ' split button'}>
          <SplitButton.Action startContent={<FlashIconOutlinedRounded />}>
            {type}
          </SplitButton.Action>
          <SplitButton.Trigger />
          <SplitButton.Content>
            <SplitButton.Item>Duplicate</SplitButton.Item>
            <SplitButton.Item>Archive</SplitButton.Item>
          </SplitButton.Content>
        </SplitButton>
      ))}
    </div>
  );
}

render(<TypesDemo />);
```

## Variants and appearances

Use `primary` for the most important action on the page, `secondary` for less
prominent ones, and `neutral` for contextual actions. `appearance` is `filled`,
`outlined` or `filledLight`.

```tsx
function AppearancesDemo() {
  return (
    <div className="grid gap-4">
      {['primary', 'secondary', 'neutral'].map(variant => (
        <div key={variant} className="flex flex-wrap items-center gap-6">
          {['filled', 'outlined', 'filledLight'].map(appearance => (
            <SplitButton
              key={appearance}
              variant={variant}
              appearance={appearance}
              aria-label={variant + ' ' + appearance}
            >
              <SplitButton.Action startContent={<FlashIconOutlinedRounded />}>
                Button
              </SplitButton.Action>
              <SplitButton.Trigger />
              <SplitButton.Content>
                <SplitButton.Item>Option</SplitButton.Item>
              </SplitButton.Content>
            </SplitButton>
          ))}
        </div>
      ))}
    </div>
  );
}

render(<AppearancesDemo />);
```

## Sizes

```tsx
function SizesDemo() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      {['small', 'base', 'large'].map(size => (
        <SplitButton key={size} size={size} aria-label={size + ' split button'}>
          <SplitButton.Action startContent={<FlashIconOutlinedRounded />}>
            {size}
          </SplitButton.Action>
          <SplitButton.Trigger />
          <SplitButton.Content>
            <SplitButton.Item>Copy link</SplitButton.Item>
            <SplitButton.Item>Share</SplitButton.Item>
          </SplitButton.Content>
        </SplitButton>
      ))}
    </div>
  );
}

render(<SizesDemo />);
```

## Disabled and loading

`disabled` on the root disables both halves. `disabled` on `SplitButton.Action`
or `SplitButton.Trigger` disables only that half. `loading` on the action shows
Button's spinner and blocks it while the menu stays usable.

```tsx
function StatesDemo() {
  const menu = (
    <SplitButton.Content>
      <SplitButton.Item>Save as draft</SplitButton.Item>
    </SplitButton.Content>
  );

  return (
    <div className="flex flex-wrap items-center gap-6">
      <SplitButton disabled aria-label="Disabled">
        <SplitButton.Action>Disabled</SplitButton.Action>
        <SplitButton.Trigger />
        {menu}
      </SplitButton>
      <SplitButton aria-label="Action disabled">
        <SplitButton.Action disabled>Action disabled</SplitButton.Action>
        <SplitButton.Trigger />
        {menu}
      </SplitButton>
      <SplitButton aria-label="Menu disabled">
        <SplitButton.Action>Menu disabled</SplitButton.Action>
        <SplitButton.Trigger disabled />
        {menu}
      </SplitButton>
      <SplitButton aria-label="Saving">
        <SplitButton.Action loading startContent={<FlashIconOutlinedRounded />}>
          Saving
        </SplitButton.Action>
        <SplitButton.Trigger />
        {menu}
      </SplitButton>
    </div>
  );
}

render(<StatesDemo />);
```

## Remember the last choice

The action is your own content, so a menu can switch what it runs: pick a merge
method from the menu, then run it from the main button.

```tsx
function RememberDemo() {
  const options = [
    { value: 'merge', label: 'Merge pull request' },
    { value: 'squash', label: 'Squash and merge' },
    { value: 'rebase', label: 'Rebase and merge' },
  ];
  const [selected, setSelected] = React.useState(options[0]);
  const [done, setDone] = React.useState('');

  return (
    <div className="flex flex-col items-start gap-3">
      <SplitButton
        aria-label="Merge options"
        variant="secondary"
        triggerLabel="Choose a merge method"
      >
        <SplitButton.Action onClick={() => setDone(selected.label)}>
          {selected.label}
        </SplitButton.Action>
        <SplitButton.Trigger />
        <SplitButton.Content>
          {options.map(option => (
            <SplitButton.Item
              key={option.value}
              onSelect={() => setSelected(option)}
            >
              {option.label}
            </SplitButton.Item>
          ))}
        </SplitButton.Content>
      </SplitButton>
      <p className="text-sm">Ran: {done || 'nothing yet'}</p>
    </div>
  );
}

render(<RememberDemo />);
```

## Controlled

`open` / `onOpenChange` control the menu.

```tsx
function ControlledDemo() {
  const [open, setOpen] = React.useState(false);

  return (
    <div className="flex flex-col items-start gap-3">
      <SplitButton
        aria-label="Share options"
        open={open}
        onOpenChange={setOpen}
        appearance="outlined"
      >
        <SplitButton.Action startContent={<CopyIconOutlinedRounded />}>
          Copy link
        </SplitButton.Action>
        <SplitButton.Trigger />
        <SplitButton.Content>
          <SplitButton.Item>Copy as Markdown</SplitButton.Item>
          <SplitButton.Item>Copy embed code</SplitButton.Item>
        </SplitButton.Content>
      </SplitButton>
      <p className="text-sm">Open: {String(open)}</p>
    </div>
  );
}

render(<ControlledDemo />);
```

## Accessibility & Keyboard

- The root is `role="group"`; name it with `aria-label` or `aria-labelledby`.
- The action and the toggle are two tab stops. The toggle is icon-only and is
  named by `triggerLabel` (default "More options"); translate it there or
  through the provider's `SplitButton` `defaultProps`.
- The toggle has `aria-haspopup="menu"`, `aria-expanded` and `aria-controls`;
  the panel is `role="menu"`, labelled by the toggle.
- Opening with a click focuses nothing inside the panel; opening with the
  keyboard highlights the first (or last) item. Closing returns focus to the
  toggle.

| Key           | Behavior                                                        |
| ------------- | --------------------------------------------------------------- |
| Enter / Space | On the action: run it. On the toggle: open and highlight first. |
| ↓ / ↑         | On the toggle: open onto the first / last item.                 |
| ↓ / ↑         | In the menu: next / previous enabled item; wraps.               |
| Home / End    | First / last enabled item.                                      |
| Enter / Space | In the menu: select the highlighted item.                       |
| Esc           | Close and return focus to the toggle.                           |
| Tab           | Kept inside a modal menu (the default); closes a non-modal one. |
| Characters    | Typeahead to the matching item.                                 |

## API Reference

### SplitButton {#split-button}

See
[Spar DropdownMenu docs](https://v2.takeoffui.com/headless/docs/Components/DropdownMenu)
for primitive behavior.

#### Props {#split-button-props}

| Name          | Type                                                         | Default        | Description                                                                                                                                |
| ------------- | ------------------------------------------------------------ | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| children      | `React.ReactNode`                                            | -              |                                                                                                                                            |
| variant       | `ButtonVariant`                                              | 'primary'      | Color variant, shared by both halves.                                                                                                      |
| appearance    | `SplitButtonAppearance`                                      | 'filled'       | Visual appearance, shared by both halves.                                                                                                  |
| size          | `SplitButtonSize`                                            | 'base'         | Size scale for both halves and the menu.                                                                                                   |
| type          | `SplitButtonType`                                            | 'basic'        | How the halves are combined. See `SplitButtonType`.                                                                                        |
| disabled      | `boolean`                                                    | false          | Disables both halves: the action and the menu toggle. Use `disabled` on `SplitButton.Action` or `SplitButton.Trigger` to disable only one. |
| triggerLabel  | `string`                                                     | 'More options' | Accessible name of the icon-only menu toggle. An empty string falls back to the default so the toggle never loses its name.                |
| classNames    | `Partial<Record<"root", string>>`                            | -              | Per-slot class name overrides.                                                                                                             |
| slotProps     | `Partial<Record<"root", React.HTMLAttributes<HTMLElement>>>` | -              | Per-slot HTML attribute overrides.                                                                                                         |
| open          | `boolean`                                                    | -              | Controlled open state                                                                                                                      |
| defaultOpen   | `boolean`                                                    | false          | Uncontrolled default open state                                                                                                            |
| modal         | `boolean`                                                    | true           | Whether menu is modal (focus trapped)                                                                                                      |
| closeOnSelect | `boolean`                                                    | true           | Whether to close the menu after an item is selected                                                                                        |
| className     | `string`                                                     | -              |                                                                                                                                            |

#### Events {#split-button-events}

| Name         | Type                      | Default | Description                      |
| ------------ | ------------------------- | ------- | -------------------------------- |
| onOpenChange | `(open: boolean) => void` | -       | Callback when open state changes |

#### Data attributes {#split-button-data-attributes}

| Attribute        | Applied when             | Purpose                                                             |
| ---------------- | ------------------------ | ------------------------------------------------------------------- |
| data-slot="root" | Always                   | Stable selector for wrapper styling on the root slot.               |
| data-variant     | Always                   | Resolved `variant`; picks the `basic` divider colour.               |
| data-appearance  | Always                   | Resolved `appearance`; outlined halves share one border in `basic`. |
| data-size        | Always                   | Resolved `size`.                                                    |
| data-type        | Always                   | Resolved combination `type`: `basic`, `divided` or `relaxed`.       |
| data-disabled    | When `disabled` is true. | Both halves are disabled.                                           |

### SplitButton.Action {#split-button-action}

#### Props {#split-button-action-props}

| Name         | Type                                                         | Default | Description                                                                                               |
| ------------ | ------------------------------------------------------------ | ------- | --------------------------------------------------------------------------------------------------------- |
| children     | `React.ReactNode`                                            | -       |                                                                                                           |
| startContent | `React.ReactNode`                                            | -       | Content rendered before the label — typically an icon.                                                    |
| endContent   | `React.ReactNode`                                            | -       | Content rendered after the label.                                                                         |
| loading      | `boolean`                                                    | -       | Shows a spinner in place of the start/end content and blocks activation.                                  |
| disabled     | `boolean`                                                    | -       | Disables the action only; the menu toggle stays usable. Use the root's `disabled` to disable both halves. |
| classNames   | `Partial<Record<"root", string>>`                            | -       | Per-slot class name overrides.                                                                            |
| slotProps    | `Partial<Record<"root", React.HTMLAttributes<HTMLElement>>>` | -       | Per-slot HTML attribute overrides.                                                                        |
| className    | `string`                                                     | -       |                                                                                                           |

#### Data attributes {#split-button-action-data-attributes}

| Attribute        | Applied when                           | Purpose                                               |
| ---------------- | -------------------------------------- | ----------------------------------------------------- |
| data-slot="root" | Always                                 | Stable selector for wrapper styling on the root slot. |
| data-variant     | Always                                 | The group `variant`; Button recipe colour.            |
| data-type        | Always                                 | The group `appearance` (Button vocabulary).           |
| data-size        | Always                                 | The group `size`.                                     |
| data-disabled    | When the half or the root is disabled. | Disabled styling. Emitted by Spar.                    |
| data-loading     | When `loading` is true.                | Shows the spinner and blocks activation.              |

### SplitButton.Trigger {#split-button-trigger}

#### Props {#split-button-trigger-props}

| Name       | Type                                                         | Default | Description                                                                                                                                              |
| ---------- | ------------------------------------------------------------ | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| children   | `React.ReactNode`                                            | -       | Replaces the default chevron glyph. The trigger stays icon-only; its accessible name comes from the root's `triggerLabel` (or an explicit `aria-label`). |
| disabled   | `boolean`                                                    | -       | Disables the menu toggle only; the action stays usable.                                                                                                  |
| classNames | `Partial<Record<"root", string>>`                            | -       | Per-slot class name overrides.                                                                                                                           |
| slotProps  | `Partial<Record<"root", React.HTMLAttributes<HTMLElement>>>` | -       | Per-slot HTML attribute overrides.                                                                                                                       |
| className  | `string`                                                     | -       |                                                                                                                                                          |

#### Data attributes {#split-button-trigger-data-attributes}

| Attribute        | Applied when                           | Purpose                                                        |
| ---------------- | -------------------------------------- | -------------------------------------------------------------- |
| data-slot="root" | Always                                 | Stable selector for wrapper styling on the root slot.          |
| data-variant     | Always                                 | The group `variant`; Button recipe colour.                     |
| data-type        | Always                                 | The group `appearance` (Button vocabulary).                    |
| data-size        | Always                                 | The group `size`.                                              |
| data-disabled    | When the half or the root is disabled. | Disabled styling. Emitted by Spar.                             |
| data-icon-only   | Always                                 | Square icon-only padding (Button vocabulary).                  |
| data-state       | Always                                 | `open` while the menu is open, else `closed`. Emitted by Spar. |

### SplitButton.Content {#split-button-content}

#### Props {#split-button-content-props}

| Name       | Type                                                         | Default       | Description                                                                |
| ---------- | ------------------------------------------------------------ | ------------- | -------------------------------------------------------------------------- |
| children   | `React.ReactNode`                                            | -             |                                                                            |
| classNames | `Partial<Record<"root", string>>`                            | -             | Per-slot class name overrides.                                             |
| slotProps  | `Partial<Record<"root", React.HTMLAttributes<HTMLElement>>>` | -             | Per-slot HTML attribute overrides.                                         |
| side       | `Side`                                                       | 'bottom'      | Preferred placement side                                                   |
| align      | `Align`                                                      | 'center'      | Alignment on placement side                                                |
| container  | `HTMLElement \| null`                                        | document.body | Portal container element. Content is portaled to document.body by default. |
| sideOffset | `number`                                                     | 8             | Distance in pixels between the panel and its trigger (or anchor point)     |
| className  | `string`                                                     | -             |                                                                            |

#### Events {#split-button-content-events}

| Name                 | Type                             | Default | Description                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| -------------------- | -------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| onEscapeKeyDown      | `(event: KeyboardEvent) => void` | -       | Fired when Escape is pressed while the menu is open, before the menu acts on the key. Receives the native keyboard event; call `preventDefault()` on it to keep the menu open.                                                                                                                                                                                                                                                                          |
| onPointerDownOutside | `(event: PointerEvent) => void`  | -       | Fired on a pointer press outside the menu and its trigger, before the menu closes. Call `preventDefault()` on the event to keep the menu open.                                                                                                                                                                                                                                                                                                          |
| onFocusOutside       | `(event: FocusEvent) => void`    | -       | Fired when focus moves outside the menu and its trigger. Receives a cancelable `focusoutside` `FocusEvent` dispatched on the newly focused element (native `focusin` is not cancelable); `event.target` is the element that received focus. A non-modal menu closes afterwards — call `preventDefault()` to keep it open. A modal menu (the default) stays open and pulls focus back to its first item — `preventDefault()` skips that focus recapture. |

#### Data attributes {#split-button-content-data-attributes}

| Attribute        | Applied when | Purpose                                                                                   |
| ---------------- | ------------ | ----------------------------------------------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot.                                     |
| data-size        | Always       | Reflects the resolved `SplitButton.size` for menu item sizing.                            |
| data-side        | Always       | The side of the toggle the panel was placed on after collision handling. Emitted by Spar. |

### Type Definitions {#split-button-type-definitions}

| Name                  | Definition                                                                                                    |
| --------------------- | ------------------------------------------------------------------------------------------------------------- |
| ButtonVariant         | `'primary' \| 'secondary' \| 'neutral' \| 'info' \| 'success' \| 'danger' \| 'warning' \| 'white' \| 'black'` |
| SplitButtonAppearance | `'filled' \| 'filledLight' \| 'outlined'`                                                                     |
| SplitButtonSize       | `'small' \| 'base' \| 'large'`                                                                                |
| SplitButtonType       | `'basic' \| 'divided' \| 'relaxed'`                                                                           |
| Side                  | `'top' \| 'right' \| 'bottom' \| 'left'`                                                                      |
| Align                 | `'start' \| 'center' \| 'end'`                                                                                |

## When to use

one action is the common choice and a few alternatives belong next to it (save /
save as, merge methods, export formats). Not this — a menu with no main action
is `Dropdown`; two equally important actions are two `Button`s; a choice between
views is `ToggleButtonGroup`.
