<!-- prettier-ignore-start -->

<!-- prettier-ignore-end -->

# Sidebar

`Sidebar` is the side navigation of an application shell. It holds groups of
items, items that disclose nested submenus, an optional search row, and header
and footer bands for a logo, a user or a support card. It collapses to an
icon-only rail, either on its own (uncontrolled) or driven by the layout around
it (controlled).

## Usage

```tsx
import { Sidebar } from '@takeoff-ui/react-spar';
```

```tsx
<Sidebar>
  <Sidebar.Header>
    <Logo />
    <Sidebar.Trigger />
  </Sidebar.Header>
  <Sidebar.Search>{/* an Input */}</Sidebar.Search>
  <Sidebar.Content>
    <Sidebar.Group>
      <Sidebar.GroupLabel>Main</Sidebar.GroupLabel>
      <Sidebar.Item href="/" current startContent={<Icon />}>
        Dashboard
      </Sidebar.Item>
      <Sidebar.Submenu>
        <Sidebar.SubmenuTrigger startContent={<Icon />}>
          Bookings
        </Sidebar.SubmenuTrigger>
        <Sidebar.SubmenuContent>
          <Sidebar.Item href="/bookings/upcoming">Upcoming</Sidebar.Item>
        </Sidebar.SubmenuContent>
      </Sidebar.Submenu>
    </Sidebar.Group>
  </Sidebar.Content>
  <Sidebar.Footer>{/* user, support card */}</Sidebar.Footer>
</Sidebar>
```

`Sidebar.Item` renders a link (``) by default. Pass your router's link component
through `as` (for example `as={NextLink}`), or `as="button"` for an action.

## Playground

```tsx
function PlaygroundDemo() {
  const [current, setCurrent] = React.useState('dashboard');
  const link = id => ({
    href: '#' + id,
    current: current === id,
    onClick: event => {
      event.preventDefault();
      setCurrent(id);
    },
  });

  return (
    <div style={{ height: 640 }}>
      <Sidebar>
        <Sidebar.Header>
          {({ collapsed }) => (
            <>
              {collapsed ? null : (
                <span className="font-semibold">Takeoff</span>
              )}
              <Sidebar.Trigger />
            </>
          )}
        </Sidebar.Header>
        <Sidebar.Search>
          <Input size="small">
            <Input.Prefix>
              <SearchIconOutlinedRounded />
            </Input.Prefix>
            <Input.Field aria-label="Search" placeholder="Search" />
          </Input>
        </Sidebar.Search>
        <Sidebar.Content>
          <Sidebar.Group>
            <Sidebar.GroupLabel>Main</Sidebar.GroupLabel>
            <Sidebar.Item
              {...link('dashboard')}
              startContent={<DashboardIconOutlinedRounded />}
            >
              Dashboard
            </Sidebar.Item>
            <Sidebar.Item
              {...link('flights')}
              startContent={<AirplaneIconOutlinedRounded />}
            >
              Flights
            </Sidebar.Item>
            <Sidebar.Submenu defaultOpen>
              <Sidebar.SubmenuTrigger
                startContent={<TicketIconOutlinedRounded />}
              >
                Bookings
              </Sidebar.SubmenuTrigger>
              <Sidebar.SubmenuContent>
                <Sidebar.Item {...link('upcoming')}>Upcoming</Sidebar.Item>
                <Sidebar.Item {...link('past')}>Past</Sidebar.Item>
                <Sidebar.Item {...link('cancelled')}>Cancelled</Sidebar.Item>
              </Sidebar.SubmenuContent>
            </Sidebar.Submenu>
            <Sidebar.Item
              {...link('calendar')}
              startContent={<CalendarIconOutlinedRounded />}
            >
              Calendar
            </Sidebar.Item>
          </Sidebar.Group>
          <Sidebar.Group>
            <Sidebar.GroupLabel>Workspace</Sidebar.GroupLabel>
            <Sidebar.Item
              {...link('reports')}
              startContent={<ChartBarIconOutlinedRounded />}
            >
              Reports
            </Sidebar.Item>
            <Sidebar.Item
              {...link('team')}
              startContent={<UserGroupIconOutlinedRounded />}
            >
              Team
            </Sidebar.Item>
            <Sidebar.Item
              {...link('messages')}
              startContent={<MailIconOutlinedRounded />}
              endContent="12"
            >
              Messages
            </Sidebar.Item>
          </Sidebar.Group>
        </Sidebar.Content>
        <Sidebar.Footer type="divided">
          <Sidebar.Item
            {...link('settings')}
            startContent={<GearIconOutlinedRounded />}
          >
            Settings
          </Sidebar.Item>
        </Sidebar.Footer>
      </Sidebar>
    </div>
  );
}

render(<PlaygroundDemo />);
```

## Collapsed

`Sidebar.Trigger` collapses the sidebar to a rail that keeps only the
`startContent` of each item. Labels stay in the accessibility tree, the search
row hides, and group labels give way to dividers. Pressing a submenu trigger on
the rail expands the sidebar and opens that submenu.

`collapsed` / `onCollapsedChange` are a controlled pair, and `defaultCollapsed`
starts an uncontrolled sidebar collapsed. The root emits `data-state`
(`expanded` | `collapsed`) and `data-collapsed`.

```tsx
function CollapsedDemo() {
  const [collapsed, setCollapsed] = React.useState(true);

  return (
    <div className="flex w-full items-start gap-6" style={{ height: 480 }}>
      <Sidebar collapsed={collapsed} onCollapsedChange={setCollapsed}>
        <Sidebar.Header>
          <Sidebar.Trigger />
        </Sidebar.Header>
        <Sidebar.Content>
          <Sidebar.Group>
            <Sidebar.Item
              href="#dashboard"
              current
              startContent={<DashboardIconOutlinedRounded />}
            >
              Dashboard
            </Sidebar.Item>
            <Sidebar.Item
              href="#flights"
              startContent={<AirplaneIconOutlinedRounded />}
            >
              Flights
            </Sidebar.Item>
            <Sidebar.Submenu>
              <Sidebar.SubmenuTrigger
                startContent={<TicketIconOutlinedRounded />}
              >
                Bookings
              </Sidebar.SubmenuTrigger>
              <Sidebar.SubmenuContent>
                <Sidebar.Item href="#upcoming">Upcoming</Sidebar.Item>
                <Sidebar.Item href="#past">Past</Sidebar.Item>
              </Sidebar.SubmenuContent>
            </Sidebar.Submenu>
          </Sidebar.Group>
          <Sidebar.Group>
            <Sidebar.Item
              href="#reports"
              startContent={<ChartBarIconOutlinedRounded />}
            >
              Reports
            </Sidebar.Item>
            <Sidebar.Item
              href="#team"
              startContent={<UserGroupIconOutlinedRounded />}
            >
              Team
            </Sidebar.Item>
          </Sidebar.Group>
        </Sidebar.Content>
      </Sidebar>
      <span>{collapsed ? 'collapsed' : 'expanded'}</span>
    </div>
  );
}

render(<CollapsedDemo />);
```

### Width

The sidebar is `248px` wide and `80px` collapsed. A layout can read or change
both through the `--tk-sidebar-expanded-width` and
`--tk-sidebar-collapsed-width` custom properties, set on the sidebar or any
ancestor. Give the sidebar a height (for example the full viewport) and its
content scrolls between the header and the footer.

## Size

`size` scales the padding and gap of every item: `small`, `base` (the default)
or `large`.

```tsx
<div
  className="flex w-full flex-wrap items-start gap-6"
  style={{ height: 260 }}
>
  {['small', 'base', 'large'].map(size => (
    <Sidebar key={size} size={size} aria-label={size + ' sidebar'}>
      <Sidebar.Content>
        <Sidebar.Group>
          <Sidebar.GroupLabel>{size}</Sidebar.GroupLabel>
          <Sidebar.Item
            href="#dashboard"
            current
            startContent={<DashboardIconOutlinedRounded />}
          >
            Dashboard
          </Sidebar.Item>
          <Sidebar.Item
            href="#flights"
            startContent={<AirplaneIconOutlinedRounded />}
          >
            Flights
          </Sidebar.Item>
        </Sidebar.Group>
      </Sidebar.Content>
    </Sidebar>
  ))}
</div>
```

## Header and footer bands

`Sidebar.Header` and `Sidebar.Footer` take a `type`: `basic` (the default),
`divided` (a border toward the content), `light` (a light band), `dark` or
`primary` (a filled band with light content). Both accept a function of
`{ collapsed }` as children, to show a smaller logo or only an avatar on the
rail.

```tsx
<div className="flex w-full flex-wrap items-start gap-6">
  {['basic', 'divided', 'light', 'dark', 'primary'].map(type => (
    <div key={type} style={{ height: 300 }}>
      <Sidebar aria-label={type + ' sidebar'}>
        <Sidebar.Header type={type}>
          <span className="font-semibold">{type}</span>
          <Sidebar.Trigger />
        </Sidebar.Header>
        <Sidebar.Content>
          <Sidebar.Group>
            <Sidebar.Item
              href="#dashboard"
              startContent={<DashboardIconOutlinedRounded />}
            >
              Dashboard
            </Sidebar.Item>
          </Sidebar.Group>
        </Sidebar.Content>
        <Sidebar.Footer type={type}>
          <div className="flex items-center gap-3">
            <Avatar name="Ada Lovelace" size="small" />
            <span>Ada Lovelace</span>
          </div>
        </Sidebar.Footer>
      </Sidebar>
    </div>
  ))}
</div>
```

## Item states

`current` marks the page the user is on (`aria-current="page"`). `disabled`
takes a link out of the tab order and cancels its clicks; on a `button` it sets
the native `disabled` attribute. `endContent` holds a count or a badge and hides
on the rail.

```tsx
<div style={{ height: 300 }}>
  <Sidebar aria-label="Item states">
    <Sidebar.Content>
      <Sidebar.Group>
        <Sidebar.Item
          href="#default"
          startContent={<DashboardIconOutlinedRounded />}
        >
          Default
        </Sidebar.Item>
        <Sidebar.Item
          href="#current"
          current
          startContent={<AirplaneIconOutlinedRounded />}
        >
          Current page
        </Sidebar.Item>
        <Sidebar.Item
          href="#disabled"
          disabled
          startContent={<CalendarIconOutlinedRounded />}
        >
          Disabled
        </Sidebar.Item>
        <Sidebar.Item
          as="button"
          onClick={() => alert('Signed out')}
          startContent={<InfoIconOutlinedRounded />}
        >
          A button item
        </Sidebar.Item>
      </Sidebar.Group>
    </Sidebar.Content>
  </Sidebar>
</div>
```

## Labels

`labels` names the landmark and the trigger in both states, merged per key over
provider `defaultProps.labels`. An explicit `aria-label` on the root or the
trigger wins.

```tsx
<div style={{ height: 200 }}>
  <Sidebar
    labels={{
      landmark: 'Ana menü',
      collapse: 'Menüyü daralt',
      expand: 'Menüyü genişlet',
    }}
  >
    <Sidebar.Header>
      <span className="font-semibold">Takeoff</span>
      <Sidebar.Trigger />
    </Sidebar.Header>
    <Sidebar.Content>
      <Sidebar.Group>
        <Sidebar.Item
          href="#panel"
          current
          startContent={<DashboardIconOutlinedRounded />}
        >
          Panel
        </Sidebar.Item>
      </Sidebar.Group>
    </Sidebar.Content>
  </Sidebar>
</div>
```

## Accessibility & Keyboard

- The root is a `<nav>` landmark named by `labels.landmark` (`"Sidebar"`).
- `Sidebar.Trigger` is a button with `aria-expanded` and `aria-controls`
  pointing at the sidebar. Its name switches between `labels.collapse` and
  `labels.expand`.
- `Sidebar.Group` is a `role="group"`, named by its `Sidebar.GroupLabel` when it
  has one.
- The current item carries `aria-current="page"`.
- `Sidebar.SubmenuTrigger` is a disclosure button with `aria-expanded`, and
  `aria-controls` while open.
- On the rail, item labels are visually hidden but still name each item.
- Tab moves through the items in order. While focus is on an item, ArrowDown /
  ArrowUp move to the next or previous item and Home / End to the first or last,
  skipping disabled ones. Focus does not wrap.
- Enter follows a link; Enter or Space presses a button item or a submenu
  trigger.

## API Reference

### Sidebar {#sidebar}

#### Props {#sidebar-props}

| Name             | Type                                            | Default | Description                                                                               |
| ---------------- | ----------------------------------------------- | ------- | ----------------------------------------------------------------------------------------- |
| children         | `React.ReactNode`                               | -       | The sidebar parts.                                                                        |
| size             | `<a href="#sidebar-td-sidebarsize">SidebarSize` | 'base'  | Size of the items. Emitted as `data-size`.                                                |
| labels           | `Partial<SidebarLabels>`                        | -       | Per-key overrides of the user-facing strings, merged over provider `defaultProps.labels`. |
| collapsed        | `boolean`                                       | -       | Controlled collapsed state.                                                               |
| defaultCollapsed | `boolean`                                       | false   | Initial collapsed state when uncontrolled.                                                |
| className        | `string`                                        | -       | Appends custom classes to the root slot of this part.                                     |

#### Events {#sidebar-events}

| Name              | Type                           | Default | Description                                               |
| ----------------- | ------------------------------ | ------- | --------------------------------------------------------- |
| onCollapsedChange | `(collapsed: boolean) => void` | -       | Fires once per collapsed-state change, controlled or not. |

#### Data attributes {#sidebar-data-attributes}

| Attribute        | Applied when     | Purpose                                                                              |
| ---------------- | ---------------- | ------------------------------------------------------------------------------------ |
| data-slot="root" | Always           | Stable selector for wrapper styling on the root slot.                                |
| data-size        | Always           | Reflects the resolved `size` (`small` \| `base` \| `large`). Emitted by the wrapper. |
| data-state       | Always           | `expanded` or `collapsed`. Emitted by Spar.                                          |
| data-collapsed   | While collapsed. | Theme hook for the icon rail. Emitted by Spar.                                       |

### Sidebar.Header {#sidebar-header}

#### Props {#sidebar-header-props}

| Name      | Type              | Default | Description                                           |
| --------- | ----------------- | ------- | ----------------------------------------------------- |
| children  | `React.ReactNode` | -       | Content, or a function of `{ collapsed }`.            |
| type      | `SidebarBandType` | 'basic' | Band style. Emitted as `data-type`.                   |
| className | `string`          | -       | Appends custom classes to the root slot of this part. |

#### Data attributes {#sidebar-header-data-attributes}

| Attribute        | Applied when | Purpose                                                                                                        |
| ---------------- | ------------ | -------------------------------------------------------------------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot.                                                          |
| data-type        | Always       | Reflects the resolved `type` (`basic` \| `divided` \| `light` \| `dark` \| `primary`). Emitted by the wrapper. |

### Sidebar.Trigger {#sidebar-trigger}

#### Data attributes {#sidebar-trigger-data-attributes}

| Attribute        | Applied when | Purpose                                                            |
| ---------------- | ------------ | ------------------------------------------------------------------ |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot.              |
| data-state       | Always       | `expanded` or `collapsed`, mirroring the sidebar. Emitted by Spar. |

### Sidebar.Search {#sidebar-search}

#### Data attributes {#sidebar-search-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### Sidebar.Content {#sidebar-content}

#### Data attributes {#sidebar-content-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### Sidebar.Group {#sidebar-group}

#### Data attributes {#sidebar-group-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### Sidebar.GroupLabel {#sidebar-group-label}

#### Data attributes {#sidebar-group-label-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### Sidebar.Item {#sidebar-item}

#### Props {#sidebar-item-props}

| Name         | Type              | Default | Description                                                                                                                                       |
| ------------ | ----------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| children     | `React.ReactNode` | -       | The label. Visually hidden while collapsed, where it stays the accessible name.                                                                   |
| startContent | `React.ReactNode` | -       | Content before the label, typically an icon. Stays visible while collapsed.                                                                       |
| endContent   | `React.ReactNode` | -       | Content after the label, such as a badge or a chevron. Hidden while collapsed.                                                                    |
| disabled     | `boolean`         | false   | Disables the item. A `button` gets `disabled`; any other element gets `aria-disabled`, leaves the tab order, loses its `href` and cancels clicks. |
| current      | `boolean`         | false   | Marks the item as the current page (`aria-current="page"`).                                                                                       |
| className    | `string`          | -       | Appends custom classes to the root slot of this part.                                                                                             |

#### Data attributes {#sidebar-item-data-attributes}

| Attribute                 | Applied when                | Purpose                                                                            |
| ------------------------- | --------------------------- | ---------------------------------------------------------------------------------- |
| data-slot="root"          | Always                      | Stable selector for wrapper styling on the root slot.                              |
| data-slot="start-content" | When `startContent` is set. | Stable selector for the `start-content` slot.                                      |
| data-slot="label"         | Always                      | Stable selector for the `label` slot.                                              |
| data-slot="end-content"   | When `endContent` is set.   | Stable selector for the `end-content` slot.                                        |
| data-current              | When `current` is true.     | Theme hook for the current page, alongside `aria-current="page"`. Emitted by Spar. |
| data-disabled             | When `disabled` is true.    | Theme hook for the disabled item. Emitted by Spar.                                 |

### Sidebar.Submenu {#sidebar-submenu}

#### Props {#sidebar-submenu-props}

| Name        | Type                                                         | Default | Description                                                |
| ----------- | ------------------------------------------------------------ | ------- | ---------------------------------------------------------- |
| children    | `React.ReactNode`                                            | -       | A `Sidebar.SubmenuTrigger` and a `Sidebar.SubmenuContent`. |
| classNames  | `Partial<Record<"root", string>>`                            | -       | Per-slot class name overrides.                             |
| slotProps   | `Partial<Record<"root", React.HTMLAttributes<HTMLElement>>>` | -       | Per-slot HTML attribute overrides.                         |
| disabled    | `boolean`                                                    | false   | Whether the collapsible is disabled                        |
| open        | `boolean`                                                    | -       | Controlled open state                                      |
| defaultOpen | `boolean`                                                    | false   | Default open state for uncontrolled usage                  |
| className   | `string`                                                     | -       | Appends custom classes to the root slot of this part.      |

#### Events {#sidebar-submenu-events}

| Name         | Type                      | Default | Description                            |
| ------------ | ------------------------- | ------- | -------------------------------------- |
| onOpenChange | `(open: boolean) => void` | -       | Callback fired when open state changes |

#### Data attributes {#sidebar-submenu-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### Sidebar.SubmenuTrigger {#sidebar-submenu-trigger}

#### Props {#sidebar-submenu-trigger-props}

| Name         | Type                                                                                | Default | Description                                                                 |
| ------------ | ----------------------------------------------------------------------------------- | ------- | --------------------------------------------------------------------------- |
| children     | `React.ReactNode \| ((state: SidebarSubmenuTriggerRenderProps) => React.ReactNode)` | -       | Content, or a function of the disclosure state.                             |
| startContent | `React.ReactNode`                                                                   | -       | Content before the label, typically an icon. Stays visible while collapsed. |
| className    | `string`                                                                            | -       | Appends custom classes to the root slot of this part.                       |

#### Data attributes {#sidebar-submenu-trigger-data-attributes}

| Attribute                 | Applied when                  | Purpose                                                                               |
| ------------------------- | ----------------------------- | ------------------------------------------------------------------------------------- |
| data-slot="root"          | Always                        | Stable selector for wrapper styling on the root slot.                                 |
| data-slot="start-content" | When `startContent` is set.   | Stable selector for the `start-content` slot.                                         |
| data-slot="label"         | Always                        | Stable selector for the `label` slot.                                                 |
| data-slot="indicator"     | Always                        | Stable selector for the `indicator` slot.                                             |
| data-state                | Always                        | `open` or `closed` (always `closed` while the sidebar is collapsed). Emitted by Spar. |
| data-disabled             | When the submenu is disabled. | Theme hook for the disabled trigger. Emitted by Spar.                                 |

### Sidebar.SubmenuContent {#sidebar-submenu-content}

#### Data attributes {#sidebar-submenu-content-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### Sidebar.Footer {#sidebar-footer}

#### Props {#sidebar-footer-props}

| Name      | Type              | Default | Description                                           |
| --------- | ----------------- | ------- | ----------------------------------------------------- |
| children  | `React.ReactNode` | -       | Content, or a function of `{ collapsed }`.            |
| type      | `SidebarBandType` | 'basic' | Band style. Emitted as `data-type`.                   |
| className | `string`          | -       | Appends custom classes to the root slot of this part. |

#### Data attributes {#sidebar-footer-data-attributes}

| Attribute        | Applied when | Purpose                                                                                                        |
| ---------------- | ------------ | -------------------------------------------------------------------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot.                                                          |
| data-type        | Always       | Reflects the resolved `type` (`basic` \| `divided` \| `light` \| `dark` \| `primary`). Emitted by the wrapper. |

### Type Definitions {#sidebar-type-definitions}

| Name                             | Definition                                               |
| -------------------------------- | -------------------------------------------------------- |
| SidebarSize                      | `'small' \| 'base' \| 'large'`                           |
| SidebarLabels                    | `{ landmark: string; collapse: string; expand: string }` |
| SidebarBandType                  | `'basic' \| 'divided' \| 'light' \| 'dark' \| 'primary'` |
| SidebarSubmenuTriggerRenderProps | `{ isOpen: boolean; disabled: boolean }`                 |
