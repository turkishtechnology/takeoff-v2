# AppShell

`AppShell` is the frame of an application page. It places a
[Header](/docs/components/header), a [Sidebar](/docs/components/sidebar) and the
page content on a grid. The header and the sidebar stay in view while the page
scrolls. On narrow screens the sidebar moves into a drawer. It has no look of
its own: the parts inside it bring the design.

## Usage

```tsx
import { AppShell, Header, Sidebar } from '@takeoff-ui/react-spar';
```

```tsx
<AppShell layout="header">
  <AppShell.Header>
    <Header>
      <Header.Bar>
        <AppShell.SidebarTrigger />
        <Header.Brand />
        <Header.Actions />
      </Header.Bar>
    </Header>
  </AppShell.Header>
  <AppShell.Sidebar>
    <Sidebar>…</Sidebar>
  </AppShell.Sidebar>
  <AppShell.Main>{page}</AppShell.Main>
</AppShell>
```

Every part is optional: a shell can have no header, or no sidebar.

## Playground

```tsx
function PlaygroundDemo() {
  const [layout, setLayout] = React.useState('header');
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
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        <Button
          size="small"
          variant={layout === 'header' ? 'primary' : 'neutral'}
          onClick={() => setLayout('header')}
        >
          layout="header"
        </Button>
        <Button
          size="small"
          variant={layout === 'sidebar' ? 'primary' : 'neutral'}
          onClick={() => setLayout('sidebar')}
        >
          layout="sidebar"
        </Button>
      </div>
      {/* The shell normally fills the window; here it sits in a 560px
          scrolling box, so --tk-app-shell-height is set to that box. */}
      <div
        style={{
          height: 560,
          overflow: 'auto',
          border: '1px solid var(--border-light)',
        }}
      >
        <AppShell layout={layout} style={{ '--tk-app-shell-height': '560px' }}>
          <AppShell.Header>
            <Header size="small">
              <Header.Bar>
                <AppShell.SidebarTrigger />
                <Header.Brand as="a" href="#" aria-label="Takeoff home">
                  <AirplaneIconOutlinedRounded /> <strong>Takeoff</strong>
                </Header.Brand>
                <Header.Actions>
                  <Header.Action aria-label="Notifications, 3 unread" indicator>
                    <NotificationIconOutlinedRounded />
                  </Header.Action>
                  <Avatar size="small">
                    <Avatar.Fallback>AY</Avatar.Fallback>
                  </Avatar>
                </Header.Actions>
              </Header.Bar>
            </Header>
          </AppShell.Header>
          <AppShell.Sidebar>
            <Sidebar size="small">
              <Sidebar.Header>
                <Sidebar.Trigger />
              </Sidebar.Header>
              <Sidebar.Content>
                <Sidebar.Group>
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
                  <Sidebar.Item
                    {...link('bookings')}
                    startContent={<TicketIconOutlinedRounded />}
                  >
                    Bookings
                  </Sidebar.Item>
                  <Sidebar.Item
                    {...link('calendar')}
                    startContent={<CalendarIconOutlinedRounded />}
                  >
                    Calendar
                  </Sidebar.Item>
                  <Sidebar.Item
                    {...link('reports')}
                    startContent={<ChartBarIconOutlinedRounded />}
                  >
                    Reports
                  </Sidebar.Item>
                  <Sidebar.Item
                    {...link('settings')}
                    startContent={<GearIconOutlinedRounded />}
                  >
                    Settings
                  </Sidebar.Item>
                </Sidebar.Group>
              </Sidebar.Content>
            </Sidebar>
          </AppShell.Sidebar>
          <AppShell.Main className="p-6">
            <h2 className="mt-0 capitalize">{current}</h2>
            {Array.from({ length: 12 }, (_, i) => (
              <p key={i}>
                Scroll the page: the header and the sidebar stay where they are
                while the content moves under the header.
              </p>
            ))}
          </AppShell.Main>
        </AppShell>
      </div>
    </div>
  );
}

render(<PlaygroundDemo />);
```

## Layouts

`layout` decides which of the two runs edge to edge.

- `header` (default): the header spans the full width and the sidebar sits under
  it.
- `sidebar`: the sidebar spans the full height and the header sits beside it,
  over the content.

## Scrolling

The page itself scrolls, so anchors, find-in-page and scroll restoration work as
usual. `AppShell.Header` sticks to the top and `AppShell.Sidebar` sticks under
it: the shell measures the header (all its bars) and publishes the height as
`--tk-app-shell-header-height` on the root. A long sidebar scrolls inside its
own `Sidebar.Content`.

The shell is at least as tall as the viewport. A shell embedded in a scrolling
box of its own sets `--tk-app-shell-height` to that box's height, as the
playground above does.

Leave `Header`'s own `sticky` prop off inside the shell: `AppShell.Header`
already sticks.

## Narrow screens

Below 905px of viewport width (the `md` breakpoint), the sidebar leaves the grid
and opens as a drawer from the start edge. `AppShell.SidebarTrigger` opens it.
The trigger renders only its button and hides itself at wider widths, so place
it in the header bar. Narrow the browser window to try it in the playground.

The drawer is a Takeoff [Drawer](/docs/components/drawer): it traps focus,
closes on Escape or an overlay click, and returns focus to the trigger.
Following a link inside it closes it too, including client-side router links.
Widening the window past the breakpoint closes an open drawer.

`sidebarOpen` / `defaultSidebarOpen` / `onSidebarOpenChange` control the drawer.
The drawer shows the `Sidebar` as it is, so a collapsed sidebar stays a rail
there. Keep the sidebar expanded on narrow screens, or hide its
`Sidebar.Trigger`.

## Accessibility & Keyboard

- `AppShell.Main` is the page's `<main>` landmark. `Header` and `Sidebar` bring
  the banner and navigation landmarks.
- The first focusable element is a "Skip to main content" link. It stays hidden
  until it gets focus, then jumps to `AppShell.Main` and moves focus there.
- `AppShell.SidebarTrigger` is named "Open navigation" by default and reports
  the drawer state with `aria-expanded`.
- The drawer is a dialog named "Navigation".
- `labels` (`skipToContent`, `navigation`, `openNavigation`) changes these
  strings, per key, over provider `defaultProps.labels`.

| Key               | Action                                       |
| ----------------- | -------------------------------------------- |
| `Tab` (first)     | Shows the skip link                          |
| `Enter`           | On the skip link, moves focus to the content |
| `Enter` / `Space` | On the trigger, opens the drawer             |
| `Escape`          | Closes the drawer and focuses the trigger    |

## API Reference

### AppShell {#app-shell}

#### Props {#app-shell-props}

| Name               | Type                      | Default  | Description                                                                               |
| ------------------ | ------------------------- | -------- | ----------------------------------------------------------------------------------------- |
| children           | `React.ReactNode`         | -        | `AppShell.Header`, `AppShell.Sidebar` and `AppShell.Main`.                                |
| layout             | `AppShellLayout`          | 'header' | Placement of the header and the sidebar. Emitted as `data-layout`.                        |
| sidebarOpen        | `boolean`                 | -        | Controlled open state of the sidebar drawer (narrow screens only).                        |
| defaultSidebarOpen | `boolean`                 | false    | Initial open state of the sidebar drawer when uncontrolled.                               |
| labels             | `Partial<AppShellLabels>` | -        | Per-key overrides of the user-facing strings, merged over provider `defaultProps.labels`. |
| className          | `string`                  | -        |                                                                                           |

#### Events {#app-shell-events}

| Name                | Type                      | Default | Description                                    |
| ------------------- | ------------------------- | ------- | ---------------------------------------------- |
| onSidebarOpenChange | `(open: boolean) => void` | -       | Fires when the sidebar drawer opens or closes. |

#### Data attributes {#app-shell-data-attributes}

| Attribute            | Applied when                      | Purpose                                                                   |
| -------------------- | --------------------------------- | ------------------------------------------------------------------------- |
| data-slot="root"     | Always                            | Stable selector for wrapper styling on the root slot.                     |
| data-layout          | Always                            | Reflects `layout`: which of the header and the sidebar runs edge to edge. |
| data-slot="skipLink" | When `AppShell.Main` is rendered. | The skip link, shown only while focused.                                  |

### AppShell.Header {#app-shell-header}

#### Data attributes {#app-shell-header-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### AppShell.Sidebar {#app-shell-sidebar}

#### Data attributes {#app-shell-sidebar-data-attributes}

| Attribute           | Applied when                   | Purpose                                                  |
| ------------------- | ------------------------------ | -------------------------------------------------------- |
| data-slot="root"    | Always                         | Stable selector for wrapper styling on the root slot.    |
| data-slot="overlay" | Below 905px of viewport width. | The drawer overlay (a `Drawer.Overlay`).                 |
| data-slot="drawer"  | Below 905px of viewport width. | The drawer panel holding the sidebar (a `Drawer.Panel`). |

### AppShell.Main {#app-shell-main}

#### Data attributes {#app-shell-main-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### AppShell.SidebarTrigger {#app-shell-sidebar-trigger}

#### Props {#app-shell-sidebar-trigger-props}

| Name       | Type                                                                        | Default               | Description                                                                       |
| ---------- | --------------------------------------------------------------------------- | --------------------- | --------------------------------------------------------------------------------- |
| children   | `React.ReactNode \| ((state: DialogTriggerRenderProps) => React.ReactNode)` | -                     | Children content or render function                                               |
| aria-label | `string`                                                                    | labels.openNavigation | Accessible name of the trigger. `aria-expanded` tells whether the drawer is open. |
| className  | `string`                                                                    | -                     |                                                                                   |

#### Data attributes {#app-shell-sidebar-trigger-data-attributes}

| Attribute        | Applied when | Purpose                                                          |
| ---------------- | ------------ | ---------------------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot.            |
| data-state       | Always       | `open` while the drawer is open, else `closed`. Emitted by Spar. |

### Type Definitions {#app-shell-type-definitions}

| Name                     | Definition                                                                                        |
| ------------------------ | ------------------------------------------------------------------------------------------------- |
| AppShellLayout           | `'header' \| 'sidebar'`                                                                           |
| AppShellLabels           | `{ skipToContent: string; navigation: string; openNavigation: string }`                           |
| DialogTriggerRenderProps | `{ isOpen: boolean; disabled: boolean; open: () => void; close: () => void; toggle: () => void }` |

## When to use

an application page with a top bar, a side navigation and the content. Not this
— a header alone is `Header`; a sidebar alone is `Sidebar`; a side panel over
the page is `Drawer`.
