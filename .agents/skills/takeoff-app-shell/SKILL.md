---
name: takeoff-app-shell
description:
  'Build an AppShell (the application page frame / layout: a Header on top or
  beside, a Sidebar, and the main content, with a sticky header and sidebar, a
  skip link, and the sidebar as a drawer on narrow screens) — the AppShell from
  @takeoff-ui/react-spar (Takeoff UI / Spar React). Trigger when laying out an
  app page, dashboard or admin layout, combining Header and Sidebar, making the
  sidebar a mobile drawer / off-canvas menu, or adding a skip-to-content link.
  Use this skill WHENEVER building, adding, importing, styling, or fixing an
  AppShell or a page layout with Header + Sidebar in a React app that uses
  @takeoff-ui/react-spar / Takeoff / Spar. Not for the header or the sidebar
  themselves — use the takeoff-header / takeoff-sidebar skills for those.'
---

# AppShell — @takeoff-ui/react-spar

`AppShell` is the frame of an application page: it places a `Header`, a
`Sidebar` and the page content on a grid. The header and the sidebar stay in
view while the page scrolls; below 905px of viewport width the sidebar moves
into a drawer. It has no look of its own: the parts inside it bring the design.

**When to use:** an application page with a top bar, a side navigation and the
content. Not this — a header alone is `Header`; a sidebar alone is `Sidebar`; a
side panel over the page is `Drawer`.

## Setup

Requires the Takeoff provider + token CSS mounted once at the app root (see the
`takeoff-ui` skill or the installation docs). Then import:

```tsx
import { AppShell, Header, Sidebar } from '@takeoff-ui/react-spar';
```

## Compound parts

- `AppShell` — root grid, at least the viewport tall. `layout` (`header` |
  `sidebar`), the drawer's `sidebarOpen` / `defaultSidebarOpen` /
  `onSidebarOpenChange`, `labels`. Renders the skip link.
- `AppShell.Header` — sticky header area; holds a `Header`. Measures it, so the
  sidebar sticks under it.
- `AppShell.Sidebar` — sticky sidebar area; holds a `Sidebar`. Below 905px its
  children move into a start-edge `Drawer`.
- `AppShell.Main` — the `<main>` landmark and skip-link target.
- `AppShell.SidebarTrigger` — hamburger named "Open navigation" that opens the
  drawer; hidden at 905px and wider. Put it in `Header.Bar`.

## Basic usage

```tsx
<AppShell>
  <AppShell.Header>
    <Header>
      <Header.Bar>
        <AppShell.SidebarTrigger />
        <Header.Brand as="a" href="/">
          <Logo />
        </Header.Brand>
        <Header.Actions>…</Header.Actions>
      </Header.Bar>
    </Header>
  </AppShell.Header>
  <AppShell.Sidebar>
    <Sidebar>
      <Sidebar.Content>
        <Sidebar.Item href="/" current>
          Dashboard
        </Sidebar.Item>
      </Sidebar.Content>
    </Sidebar>
  </AppShell.Sidebar>
  <AppShell.Main>{children}</AppShell.Main>
</AppShell>
```

## Examples

### Sidebar running the full height

```tsx
<AppShell layout="sidebar">…</AppShell>
```

### Router links and a controlled drawer

Router links close the drawer too (any `a[href]` press inside it does, even when
the router prevents the native navigation).

```tsx
const [navOpen, setNavOpen] = useState(false);

<AppShell sidebarOpen={navOpen} onSidebarOpenChange={setNavOpen}>
  <AppShell.Sidebar>
    <Sidebar>
      <Sidebar.Item
        as={NavLink}
        to="/flights"
        current={pathname === '/flights'}
      >
        Flights
      </Sidebar.Item>
    </Sidebar>
  </AppShell.Sidebar>
  …
</AppShell>;
```

### Embedded in a scrolling box (e.g. a docs demo)

```tsx
<div style={{ height: 560, overflow: 'auto' }}>
  <AppShell style={{ '--tk-app-shell-height': '560px' }}>…</AppShell>
</div>
```

## Key props

| Prop                  | Type                      | Default    | Notes                                            |
| --------------------- | ------------------------- | ---------- | ------------------------------------------------ |
| `layout`              | `'header' \| 'sidebar'`   | `'header'` | Which runs edge to edge. `data-layout`.          |
| `sidebarOpen`         | `boolean`                 | -          | Controlled drawer state (narrow screens only).   |
| `defaultSidebarOpen`  | `boolean`                 | `false`    | Uncontrolled initial drawer state.               |
| `onSidebarOpenChange` | `(open: boolean) => void` | -          | Trigger, Escape, overlay, link press, widening.  |
| `labels`              | `Partial<AppShellLabels>` | -          | `skipToContent`, `navigation`, `openNavigation`. |

Full props, events, data attributes & type definitions: see
`references/full-docs.md`.

## Gotchas

- The page (window) scrolls; don't give `AppShell.Main` its own scroll unless
  you mean to. Leave `Header`'s `sticky` off: `AppShell.Header` already sticks.
- The drawer shows the `Sidebar` as it is — a collapsed sidebar stays a rail.
  Keep it expanded on narrow screens, or hide `Sidebar.Trigger` there.
- The breakpoint is the viewport's (905px, token `md`), not a container's.

## Accessibility

- `AppShell.Main` is the `<main>` landmark; render one per page.
- The skip link ("Skip to main content") is the first tab stop and stays hidden
  until focused.
- The drawer is a dialog named "Navigation": focus trap, Escape, focus return to
  the trigger.

## Reference

- Full component docs (Copy page): `references/full-docs.md`
- Live docs: https://v2.takeoffui.com/docs/components/app-shell
- Source: `packages/react-spar/src/components/app-shell/`
