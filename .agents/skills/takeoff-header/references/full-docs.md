# Header

`Header` is the top app bar: a `<header>` banner landmark holding the brand, the
main navigation, a search field and icon actions. Behavior — the navigation
menu's open state, `aria-current`, `aria-expanded` and Escape — comes from the
headless Spar `Header` primitive; the look follows the Takeoff design.

## Usage

```tsx
import { Header } from '@takeoff-ui/react-spar';
```

```tsx
<Header>
  <Header.TopBar>
    <Header.Actions />
  </Header.TopBar>
  <Header.Bar>
    <Header.MenuToggle />
    <Header.Brand />
    <Header.Nav>
      <Header.NavLink />
    </Header.Nav>
    <Header.Actions>
      <Header.Action />
    </Header.Actions>
  </Header.Bar>
  <Header.SubBar>
    <Header.Nav />
  </Header.SubBar>
</Header>
```

Search, menus and the avatar are the library's own components placed in
`Header.Actions`: an `Input`, a `Dropdown` or `Popover` whose trigger is
`Header.Action` (`<Dropdown.Trigger as={Header.Action}>`), an `Avatar`.

## Playground

```tsx
function PlaygroundDemo() {
  const links = ['Flights', 'Bookings', 'Check-in', 'Miles', 'Help'];
  const [current, setCurrent] = React.useState('Flights');

  return (
    // The header collapses its links below 1248px of its own width; the
    // wide frame shows the desktop layout inside the docs column.
    <div className="w-full overflow-x-auto pb-6">
      <div style={{ minWidth: 1280 }}>
        <Header>
          <Header.Bar>
            <Header.Brand as="a" href="#" aria-label="Takeoff home">
              <AirplaneIconOutlinedRounded /> <strong>Takeoff</strong>
            </Header.Brand>
            <Header.Nav>
              {links.map(link => (
                <Header.NavLink
                  key={link}
                  href={'#' + link}
                  active={link === current}
                  startContent={<AirplaneIconOutlinedRounded />}
                  onClick={event => {
                    event.preventDefault();
                    setCurrent(link);
                  }}
                >
                  {link}
                </Header.NavLink>
              ))}
            </Header.Nav>
            <Header.Actions>
              <Input size="small" className="w-56">
                <Input.Field placeholder="Search" aria-label="Search" />
                <Input.TrailingIcon>
                  <SearchIconOutlinedRounded />
                </Input.TrailingIcon>
              </Input>
              <Header.Action aria-label="Language">
                <PublicIconOutlinedRounded />
              </Header.Action>
              <Header.Action aria-label="Settings">
                <GearIconOutlinedRounded />
              </Header.Action>
              <Header.Action aria-label="Notifications, 3 unread" indicator>
                <NotificationIconOutlinedRounded />
              </Header.Action>
              <Divider orientation="vertical" className="h-6" />
              <Dropdown>
                <Dropdown.Trigger
                  as={Header.Action}
                  aria-label="Account"
                  rounded
                >
                  <Avatar name="Ada Lovelace" size="small" rounded>
                    <Avatar.Fallback>AL</Avatar.Fallback>
                  </Avatar>
                </Dropdown.Trigger>
                <Dropdown.Content align="end">
                  <Dropdown.Item>Profile</Dropdown.Item>
                  <Dropdown.Item>Sign out</Dropdown.Item>
                </Dropdown.Content>
              </Dropdown>
            </Header.Actions>
          </Header.Bar>
        </Header>
      </div>
    </div>
  );
}

render(<PlaygroundDemo />);
```

## Sizes

`size` sets the bar height (`small` 56px, `base` 64px, `large` 72px), the link
padding and the action size.

```tsx
function SizesDemo() {
  return (
    <div className="w-full overflow-x-auto pb-6">
      <div className="grid gap-6" style={{ minWidth: 1280 }}>
        {['small', 'base', 'large'].map(size => (
          <Header key={size} size={size}>
            <Header.Bar>
              <Header.Brand>
                <strong>{size}</strong>
              </Header.Brand>
              <Header.Nav aria-label={size + ' navigation'}>
                <Header.NavLink
                  href="#"
                  active
                  startContent={<AirplaneIconOutlinedRounded />}
                >
                  Flights
                </Header.NavLink>
                <Header.NavLink
                  href="#"
                  startContent={<AirplaneIconOutlinedRounded />}
                >
                  Bookings
                </Header.NavLink>
              </Header.Nav>
              <Header.Actions>
                <Header.Action aria-label="Settings">
                  <GearIconOutlinedRounded />
                </Header.Action>
                <Header.Action aria-label="Notifications" indicator>
                  <NotificationIconOutlinedRounded />
                </Header.Action>
              </Header.Actions>
            </Header.Bar>
          </Header>
        ))}
      </div>
    </div>
  );
}

render(<SizesDemo />);
```

## Distributed layout and the sub bar

`type="distributed"` centres the bar's middle child between the brand and the
actions — the navigation, or a search field. `Header.SubBar` adds a light second
row; pill links (`variant="pill"`) suit it.

```tsx
function DistributedDemo() {
  const links = ['Flights', 'Bookings', 'Check-in', 'Miles', 'Help'];

  return (
    <div className="w-full overflow-x-auto pb-6">
      <div className="grid gap-6" style={{ minWidth: 1280 }}>
        <Header type="distributed">
          <Header.Bar>
            <Header.Brand>
              <strong>Takeoff</strong>
            </Header.Brand>
            <Header.Nav>
              {links.map((link, index) => (
                <Header.NavLink
                  key={link}
                  href="#"
                  active={index === 0}
                  startContent={<AirplaneIconOutlinedRounded />}
                >
                  {link}
                </Header.NavLink>
              ))}
            </Header.Nav>
            <Header.Actions>
              <Header.Action aria-label="Settings">
                <GearIconOutlinedRounded />
              </Header.Action>
              <Header.Action aria-label="Notifications" indicator>
                <NotificationIconOutlinedRounded />
              </Header.Action>
            </Header.Actions>
          </Header.Bar>
        </Header>

        <Header type="distributed">
          <Header.Bar>
            <Header.Brand>
              <strong>Takeoff</strong>
            </Header.Brand>
            <Input size="small" className="w-80">
              <Input.Field placeholder="Search" aria-label="Search" />
              <Input.TrailingIcon>
                <SearchIconOutlinedRounded />
              </Input.TrailingIcon>
            </Input>
            <Header.Actions>
              <Header.Action aria-label="Settings">
                <GearIconOutlinedRounded />
              </Header.Action>
              <Header.Action aria-label="Notifications" indicator>
                <NotificationIconOutlinedRounded />
              </Header.Action>
            </Header.Actions>
          </Header.Bar>
          <Header.SubBar className="justify-center">
            <Header.Nav variant="pill">
              {links.map((link, index) => (
                <Header.NavLink
                  key={link}
                  href="#"
                  active={index === 0}
                  startContent={<AirplaneIconOutlinedRounded />}
                >
                  {link}
                </Header.NavLink>
              ))}
            </Header.Nav>
          </Header.SubBar>
        </Header>
      </div>
    </div>
  );
}

render(<DistributedDemo />);
```

## Top bar

`Header.TopBar` is a dark utility row above the main bar; actions inside it turn
light. A link can carry an `endContent` chevron when it opens a menu.

```tsx
function TopBarDemo() {
  return (
    <div className="w-full overflow-x-auto pb-6">
      <div style={{ minWidth: 1280 }}>
        <Header>
          <Header.TopBar>
            <Header.Actions>
              <Header.Action aria-label="Language">
                <PublicIconOutlinedRounded />
              </Header.Action>
              <Header.Action aria-label="Settings">
                <GearIconOutlinedRounded />
              </Header.Action>
              <Header.Action aria-label="Notifications, 3 unread" indicator>
                <NotificationIconOutlinedRounded />
              </Header.Action>
            </Header.Actions>
          </Header.TopBar>
          <Header.Bar>
            <Header.Brand>
              <strong>Takeoff</strong>
            </Header.Brand>
            <Header.Nav>
              <Header.NavLink
                href="#"
                active
                startContent={<AirplaneIconOutlinedRounded />}
              >
                Flights
              </Header.NavLink>
              <Header.NavLink
                href="#"
                startContent={<AirplaneIconOutlinedRounded />}
              >
                Bookings
              </Header.NavLink>
              <Header.NavLink
                href="#"
                startContent={<AirplaneIconOutlinedRounded />}
                endContent={<ChevronBottomIconOutlinedRounded />}
              >
                More
              </Header.NavLink>
            </Header.Nav>
            <Header.Actions>
              <Button endContent={<AddIconOutlinedRounded />}>
                New booking
              </Button>
            </Header.Actions>
          </Header.Bar>
        </Header>
      </div>
    </div>
  );
}

render(<TopBarDemo />);
```

## Responsive navigation

The header measures its own width. Below 1248px the main bar's `Header.Nav`
collapses and `Header.MenuToggle` appears; the toggle opens the links as a panel
under the bar. Pressing a link or Escape closes it. Place the toggle where the
design wants it — before the brand, or after the actions.

```tsx
function ResponsiveDemo() {
  const links = ['Flights', 'Bookings', 'Check-in'];

  return (
    <div className="flex w-full flex-col gap-6 pb-48">
      <p className="text-sm">
        A 375px-wide header: the links collapse behind the toggle.
      </p>
      <div style={{ width: 375, maxWidth: '100%' }}>
        <Header>
          <Header.Bar>
            <Header.MenuToggle />
            <Header.Brand>
              <strong>Takeoff</strong>
            </Header.Brand>
            <Header.Nav>
              {links.map((link, index) => (
                <Header.NavLink
                  key={link}
                  href="#"
                  active={index === 0}
                  startContent={<AirplaneIconOutlinedRounded />}
                >
                  {link}
                </Header.NavLink>
              ))}
            </Header.Nav>
            <Header.Actions>
              <Header.Action aria-label="Notifications" indicator>
                <NotificationIconOutlinedRounded />
              </Header.Action>
            </Header.Actions>
          </Header.Bar>
        </Header>
      </div>
    </div>
  );
}

render(<ResponsiveDemo />);
```

`open` / `onOpenChange` control the menu. A layout whose toggle drives a sidebar
instead passes the sidebar's id as `aria-controls` on `Header.MenuToggle` and
reads `open`.

## Layout hooks

`sticky` keeps the header at the top of its scroll container. The bar height is
published on the root as the `--tk-header-bar-height` custom property for
layouts that offset content under a sticky header.

## Accessibility & Keyboard

- The root is a `<header>`: the page's banner landmark when it is not inside an
  `<article>`, `<aside>`, `<main>`, `<nav>` or `<section>`.
- `Header.Nav` is a `<nav>` named "Main" by default. Give every nav its own
  `aria-label` when the header has more than one.
- `active` on `Header.NavLink` sets `aria-current="page"`.
- `Header.MenuToggle` is named "Menu" by default and reports the menu state with
  `aria-expanded`; `aria-controls` points at the nav.
- Escape inside the header closes the open menu and returns focus to the toggle.
  Escape inside a dropdown or popover opened from the header closes only that
  popup.
- `Header.Action` is icon-only: give it an `aria-label`, and say in it what the
  `indicator` dot means ("Notifications, 3 unread").

| Key               | Action                                   |
| ----------------- | ---------------------------------------- |
| `Tab`             | Moves through the links and actions      |
| `Enter` / `Space` | Activates a link, action or the toggle   |
| `Escape`          | Closes the open menu, focuses the toggle |

## API Reference

### Header {#header}

See [Spar Header docs](https://v2.takeoffui.com/headless/docs/Components/Header)
for primitive behavior.

#### Props {#header-props}

| Name        | Type                                                         | Default | Description                                                                                                       |
| ----------- | ------------------------------------------------------------ | ------- | ----------------------------------------------------------------------------------------------------------------- |
| children    | `React.ReactNode`                                            | -       |                                                                                                                   |
| size        | `HeaderSize`                                                 | 'base'  | Density scale. Emitted as `data-size` on the root; the recipe sizes every part from there.                        |
| type        | `HeaderType`                                                 | 'basic' | Main-bar layout. Emitted as `data-type` on the root.                                                              |
| sticky      | `boolean`                                                    | false   | Keeps the header at the top of its scroll container (`position: sticky`). Emitted as `data-sticky`.               |
| classNames  | `Partial<Record<"root", string>>`                            | -       | Per-slot class name overrides.                                                                                    |
| slotProps   | `Partial<Record<"root", React.HTMLAttributes<HTMLElement>>>` | -       | Per-slot HTML attribute overrides.                                                                                |
| id          | `string`                                                     | -       | Base id for ARIA relationships. The navigation is `${id}-nav`. Generated when omitted.                            |
| open        | `boolean`                                                    | -       | Controlled open state of the collapsible navigation menu (the menu a `HeaderMenuToggle` shows on narrow screens). |
| defaultOpen | `boolean`                                                    | false   | Initial open state of the navigation menu for uncontrolled usage.                                                 |
| className   | `string`                                                     | -       |                                                                                                                   |

#### Events {#header-events}

| Name         | Type                      | Default | Description                                                                                                                                                   |
| ------------ | ------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| onOpenChange | `(open: boolean) => void` | -       | Called when the navigation menu opens or closes: from the toggle, from Escape inside the header, or when a `HeaderNavLink` is pressed while the menu is open. |

#### Data attributes {#header-data-attributes}

| Attribute        | Applied when           | Purpose                                                                   |
| ---------------- | ---------------------- | ------------------------------------------------------------------------- |
| data-slot="root" | Always                 | Stable selector for wrapper styling on the root slot.                     |
| data-size        | Always                 | Reflects `size`; sets the bar height, link padding and action size.       |
| data-type        | Always                 | Reflects `type` (main-bar layout).                                        |
| data-sticky      | When `sticky` is true. | Sticks the header to the top of its scroll container.                     |
| data-state       | Always                 | `open` while the navigation menu is open, else `closed`. Emitted by Spar. |

### Header.TopBar {#header-top-bar}

#### Data attributes {#header-top-bar-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### Header.Bar {#header-bar}

#### Data attributes {#header-bar-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### Header.SubBar {#header-sub-bar}

#### Data attributes {#header-sub-bar-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### Header.Brand {#header-brand}

#### Data attributes {#header-brand-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### Header.Nav {#header-nav}

#### Props {#header-nav-props}

| Name       | Type                                                         | Default | Description                                                                                                       |
| ---------- | ------------------------------------------------------------ | ------- | ----------------------------------------------------------------------------------------------------------------- |
| children   | `React.ReactNode`                                            | -       |                                                                                                                   |
| variant    | `HeaderNavVariant`                                           | 'basic' | Link style. Emitted as `data-variant`.                                                                            |
| aria-label | `string`                                                     | 'Main'  | Accessible name of the navigation landmark. Give each nav in the header its own name when there is more than one. |
| classNames | `Partial<Record<"root", string>>`                            | -       | Per-slot class name overrides.                                                                                    |
| slotProps  | `Partial<Record<"root", React.HTMLAttributes<HTMLElement>>>` | -       | Per-slot HTML attribute overrides.                                                                                |
| className  | `string`                                                     | -       |                                                                                                                   |

#### Data attributes {#header-nav-data-attributes}

| Attribute        | Applied when | Purpose                                                                   |
| ---------------- | ------------ | ------------------------------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot.                     |
| data-variant     | Always       | Reflects `variant` (link style).                                          |
| data-state       | Always       | `open` while the navigation menu is open, else `closed`. Emitted by Spar. |

### Header.NavLink {#header-nav-link}

#### Props {#header-nav-link-props}

| Name         | Type                                                                    | Default | Description                                                                                                         |
| ------------ | ----------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------- |
| children     | `React.ReactNode`                                                       | -       |                                                                                                                     |
| startContent | `React.ReactNode`                                                       | -       | Content rendered before the label, typically an icon. Wrapped in the `content` slot.                                |
| endContent   | `React.ReactNode`                                                       | -       | Content rendered after the label, typically a chevron for a link that opens a menu. Wrapped in the `content` slot.  |
| classNames   | `Partial<Record<HeaderNavLinkSlot, string>>`                            | -       | Per-slot class name overrides.                                                                                      |
| slotProps    | `Partial<Record<HeaderNavLinkSlot, React.HTMLAttributes<HTMLElement>>>` | -       | Per-slot HTML attribute overrides.                                                                                  |
| active       | `boolean`                                                               | false   | Marks the link as the current page: sets `aria-current="page"` (unless `aria-current` is passed) and `data-active`. |
| className    | `string`                                                                | -       |                                                                                                                     |

#### Data attributes {#header-nav-link-data-attributes}

| Attribute           | Applied when                               | Purpose                                                                    |
| ------------------- | ------------------------------------------ | -------------------------------------------------------------------------- |
| data-slot="root"    | Always                                     | Stable selector for wrapper styling on the root slot.                      |
| data-active         | When `active` is true.                     | Marks the current page link (with `aria-current="page"`). Emitted by Spar. |
| data-slot="content" | When `startContent` / `endContent` is set. | Wraps the icon content.                                                    |
| data-slot="label"   | Always                                     | Wraps the link text.                                                       |

### Header.Actions {#header-actions}

#### Data attributes {#header-actions-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### Header.Action {#header-action}

#### Props {#header-action-props}

| Name       | Type                                                                   | Default   | Description                                                                                                                                           |
| ---------- | ---------------------------------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| children   | `React.ReactNode`                                                      | -         | Icon to render. Icon-only: give the action an `aria-label`.                                                                                           |
| variant    | `HeaderActionVariant`                                                  | 'primary' | Colour of the action while it is open (`data-state="open"`, e.g. as a `Dropdown.Trigger` or `Popover.Trigger`) or pressed. Emitted as `data-variant`. |
| rounded    | `boolean`                                                              | false     | Circular instead of rounded-square. Emitted as `data-rounded`.                                                                                        |
| indicator  | `boolean`                                                              | false     | Shows a status dot in the corner (e.g. unread notifications). The dot is decorative: say what it means in the action's `aria-label`.                  |
| classNames | `Partial<Record<HeaderActionSlot, string>>`                            | -         | Per-slot class name overrides.                                                                                                                        |
| slotProps  | `Partial<Record<HeaderActionSlot, React.HTMLAttributes<HTMLElement>>>` | -         | Per-slot HTML attribute overrides.                                                                                                                    |
| className  | `string`                                                               | -         |                                                                                                                                                       |

#### Data attributes {#header-action-data-attributes}

| Attribute             | Applied when              | Purpose                                               |
| --------------------- | ------------------------- | ----------------------------------------------------- |
| data-slot="root"      | Always                    | Stable selector for wrapper styling on the root slot. |
| data-variant          | Always                    | Reflects `variant` (open / pressed colour).           |
| data-rounded          | When `rounded` is true.   | Circular shape.                                       |
| data-slot="indicator" | When `indicator` is true. | The status dot.                                       |

### Header.MenuToggle {#header-menu-toggle}

#### Props {#header-menu-toggle-props}

| Name          | Type                                                                           | Default | Description                                                                                                               |
| ------------- | ------------------------------------------------------------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------------- |
| children      | `React.ReactNode \| ((state: HeaderMenuToggleRenderProps) => React.ReactNode)` | -       | Replaces the default menu icon; a render function receives `{ isOpen }`.                                                  |
| aria-label    | `string`                                                                       | 'Menu'  | Accessible name of the toggle. `aria-expanded` tells whether the menu is open, so the name stays the same in both states. |
| classNames    | `Partial<Record<"root", string>>`                                              | -       | Per-slot class name overrides.                                                                                            |
| slotProps     | `Partial<Record<"root", React.HTMLAttributes<HTMLElement>>>`                   | -       | Per-slot HTML attribute overrides.                                                                                        |
| aria-controls | `string`                                                                       | -       | Identifies the element (or elements) whose contents or presence are controlled by the current element.                    |
| className     | `string`                                                                       | -       |                                                                                                                           |

#### Data attributes {#header-menu-toggle-data-attributes}

| Attribute        | Applied when | Purpose                                                                   |
| ---------------- | ------------ | ------------------------------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot.                     |
| data-state       | Always       | `open` while the navigation menu is open, else `closed`. Emitted by Spar. |

### Type Definitions {#header-type-definitions}

| Name                        | Definition                       |
| --------------------------- | -------------------------------- |
| HeaderSize                  | `'small' \| 'base' \| 'large'`   |
| HeaderType                  | `'basic' \| 'distributed'`       |
| HeaderNavVariant            | `'basic' \| 'pill'`              |
| HeaderNavLinkSlot           | `'root' \| 'content' \| 'label'` |
| HeaderActionVariant         | `'primary' \| 'info'`            |
| HeaderActionSlot            | `'root' \| 'indicator'`          |
| HeaderMenuToggleRenderProps | `{ isOpen: boolean }`            |

## When to use

the app's top bar: brand, main navigation links, search, icon actions and the
user menu, with a collapsing menu on narrow screens. Not this — in-page section
switching is `Tabs`; a location trail is `Breadcrumb`.
