# MegaMenu

`MegaMenu` is site navigation whose top-level items open large panels: grouped
links with icons and descriptions, a category list on the side, images and promo
cards. Behavior — which panel is open, hover intent, the arrow keys, Escape and
closing on an outside press — comes from the headless Spar `MegaMenu` primitive
(the WAI-ARIA disclosure navigation pattern); the look follows the Takeoff
design.

## Usage

```tsx
import { MegaMenu } from '@takeoff-ui/react-spar';
```

```tsx
<MegaMenu>
  <MegaMenu.List>
    <MegaMenu.Item>
      <MegaMenu.Trigger />
      <MegaMenu.Content>
        <MegaMenu.Tabs>
          <MegaMenu.Sidebar>
            <MegaMenu.GroupTitle />
            <MegaMenu.TabList>
              <MegaMenu.Tab />
            </MegaMenu.TabList>
          </MegaMenu.Sidebar>
          <MegaMenu.TabPanel>
            <MegaMenu.Media>
              <MegaMenu.Card />
            </MegaMenu.Media>
            <MegaMenu.Body>
              <MegaMenu.Title />
              <MegaMenu.Description />
              <MegaMenu.Grid>
                <MegaMenu.Group>
                  <MegaMenu.GroupTitle />
                  <MegaMenu.Link />
                </MegaMenu.Group>
              </MegaMenu.Grid>
            </MegaMenu.Body>
          </MegaMenu.TabPanel>
        </MegaMenu.Tabs>
      </MegaMenu.Content>
    </MegaMenu.Item>
    <MegaMenu.Item>
      <MegaMenu.Link />
    </MegaMenu.Item>
  </MegaMenu.List>
</MegaMenu>
```

Every panel region is optional: a simple panel is `MegaMenu.Body` with a
`MegaMenu.Grid` of links. A top-level item with no panel is a `MegaMenu.Link`.

## Playground

Placed in `Header.Nav`, the menu takes the header's link look, its panels span
the header bar, and the header closes its collapsed menu when a panel link is
pressed. Hover a trigger to open its panel; hover a category to switch it.

```tsx
function PlaygroundDemo() {
  const art = {
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(160deg, #0b1f4d, #2d7ff9 55%, #f97316)',
  };

  return (
    // The header collapses below 1248px of its own width; the wide frame
    // shows the desktop layout inside the docs column.
    <div className="w-full overflow-x-auto pb-[480px]">
      <div style={{ minWidth: 1280 }}>
        <Header>
          <Header.Bar>
            <Header.MenuToggle />
            <Header.Brand as="a" href="#" aria-label="Takeoff home">
              <AirplaneIconOutlinedRounded /> <strong>Takeoff</strong>
            </Header.Brand>
            <Header.Nav>
              <MegaMenu>
                <MegaMenu.List>
                  <MegaMenu.Item value="travel">
                    <MegaMenu.Trigger>Plan &amp; travel</MegaMenu.Trigger>
                    <MegaMenu.Content>
                      <MegaMenu.Tabs defaultValue="flights">
                        <MegaMenu.Sidebar>
                          <MegaMenu.GroupTitle>
                            Plan &amp; travel
                          </MegaMenu.GroupTitle>
                          <MegaMenu.TabList>
                            <MegaMenu.Tab
                              value="flights"
                              startContent={<AirplaneIconOutlinedRounded />}
                            >
                              Flights
                            </MegaMenu.Tab>
                            <MegaMenu.Tab
                              value="extras"
                              startContent={<SuitcaseIconOutlinedRounded />}
                            >
                              Extras
                            </MegaMenu.Tab>
                          </MegaMenu.TabList>
                        </MegaMenu.Sidebar>
                        <MegaMenu.TabPanel value="flights">
                          <MegaMenu.Media>
                            <div style={art} />
                          </MegaMenu.Media>
                          <MegaMenu.Body>
                            <MegaMenu.Title as="h2">Flights</MegaMenu.Title>
                            <MegaMenu.Description as="p">
                              Book a flight, manage it and check in online.
                            </MegaMenu.Description>
                            <MegaMenu.Grid>
                              <MegaMenu.Link
                                href="#book"
                                startContent={<TicketIconOutlinedRounded />}
                              >
                                Book a flight
                                <MegaMenu.Description>
                                  One way, return or multi-city
                                </MegaMenu.Description>
                              </MegaMenu.Link>
                              <MegaMenu.Link
                                href="#manage"
                                startContent={<MapIconOutlinedRounded />}
                              >
                                Manage booking
                                <MegaMenu.Description>
                                  Change dates, seats or names
                                </MegaMenu.Description>
                              </MegaMenu.Link>
                              <MegaMenu.Link
                                href="#deals"
                                startContent={<PercentIconOutlinedRounded />}
                                endContent={
                                  <Badge size="small" variant="info">
                                    New
                                  </Badge>
                                }
                              >
                                Deals
                                <MegaMenu.Description>
                                  Fares for this season
                                </MegaMenu.Description>
                              </MegaMenu.Link>
                              <MegaMenu.Link
                                href="#status"
                                startContent={<InfoIconOutlinedRounded />}
                              >
                                Flight status
                                <MegaMenu.Description>
                                  Departures and arrivals
                                </MegaMenu.Description>
                              </MegaMenu.Link>
                            </MegaMenu.Grid>
                          </MegaMenu.Body>
                        </MegaMenu.TabPanel>
                        <MegaMenu.TabPanel value="extras">
                          <MegaMenu.Body>
                            <MegaMenu.Title as="h2">Extras</MegaMenu.Title>
                            <MegaMenu.Grid>
                              <MegaMenu.Link
                                href="#seat"
                                startContent={<SeatIconOutlinedRounded />}
                              >
                                Seat selection
                              </MegaMenu.Link>
                              <MegaMenu.Link
                                href="#bag"
                                startContent={<SuitcaseIconOutlinedRounded />}
                              >
                                Extra baggage
                              </MegaMenu.Link>
                              <MegaMenu.Link
                                href="#car"
                                startContent={<CarIconOutlinedRounded />}
                              >
                                Car rental
                              </MegaMenu.Link>
                            </MegaMenu.Grid>
                          </MegaMenu.Body>
                        </MegaMenu.TabPanel>
                      </MegaMenu.Tabs>
                    </MegaMenu.Content>
                  </MegaMenu.Item>
                  <MegaMenu.Item value="miles">
                    <MegaMenu.Trigger>Miles</MegaMenu.Trigger>
                    <MegaMenu.Content>
                      <MegaMenu.Body>
                        <MegaMenu.Grid columns={3}>
                          {['Earn', 'Spend', 'Status'].map(title => (
                            <MegaMenu.Group key={title}>
                              <MegaMenu.GroupTitle variant="divided">
                                {title}
                              </MegaMenu.GroupTitle>
                              <MegaMenu.Link href={'#' + title + '-flights'}>
                                On flights
                              </MegaMenu.Link>
                              <MegaMenu.Link href={'#' + title + '-partners'}>
                                With partners
                              </MegaMenu.Link>
                            </MegaMenu.Group>
                          ))}
                        </MegaMenu.Grid>
                      </MegaMenu.Body>
                    </MegaMenu.Content>
                  </MegaMenu.Item>
                  <MegaMenu.Item value="help">
                    <MegaMenu.Link href="#help">Help</MegaMenu.Link>
                  </MegaMenu.Item>
                </MegaMenu.List>
              </MegaMenu>
            </Header.Nav>
          </Header.Bar>
        </Header>
      </div>
    </div>
  );
}

render(<PlaygroundDemo />);
```

## On its own, opening on click

Outside a header the panel opens under the list. `openOn="click"` opens panels
only by click or keyboard. `active` marks the current page link; `disabled`
greys a link out.

```tsx
function StandaloneDemo() {
  return (
    <div className="pb-80">
      <MegaMenu openOn="click" aria-label="Products">
        <MegaMenu.List>
          <MegaMenu.Item value="products">
            <MegaMenu.Trigger>Products</MegaMenu.Trigger>
            <MegaMenu.Content>
              <MegaMenu.Body>
                <MegaMenu.Grid>
                  <MegaMenu.Link
                    href="#flights"
                    startContent={<AirplaneIconOutlinedRounded />}
                  >
                    Flights
                    <MegaMenu.Description>Book and manage</MegaMenu.Description>
                  </MegaMenu.Link>
                  <MegaMenu.Link
                    href="#cars"
                    startContent={<CarIconOutlinedRounded />}
                  >
                    Cars
                    <MegaMenu.Description>
                      Rent at your destination
                    </MegaMenu.Description>
                  </MegaMenu.Link>
                  <MegaMenu.Link
                    href="#lounge"
                    startContent={<StarIconOutlinedRounded />}
                    disabled
                  >
                    Lounges
                    <MegaMenu.Description>Coming soon</MegaMenu.Description>
                  </MegaMenu.Link>
                </MegaMenu.Grid>
              </MegaMenu.Body>
            </MegaMenu.Content>
          </MegaMenu.Item>
          <MegaMenu.Item value="about">
            <MegaMenu.Link href="#about" active>
              About
            </MegaMenu.Link>
          </MegaMenu.Item>
        </MegaMenu.List>
      </MegaMenu>
    </div>
  );
}

render(<StandaloneDemo />);
```

## Media and cards

`MegaMenu.Media` holds an image or `MegaMenu.Card`s. `placement` puts it before
(`start`) or after (`end`) the body, or as a full-width band above (`top`) or
below (`bottom`) it. A card is a link with a background `image` behind a scrim;
`MegaMenu.Title` and `MegaMenu.Description` inside it turn light.

```tsx
function MediaDemo() {
  const [placement, setPlacement] = React.useState('top');
  const art = {
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(160deg, #0b1f4d, #2d7ff9 55%, #f97316)',
  };

  return (
    <div className="flex flex-col gap-4 pb-[460px]">
      <div className="flex gap-2">
        {['start', 'end', 'top', 'bottom'].map(value => (
          <button
            key={value}
            type="button"
            aria-pressed={placement === value}
            onClick={() => setPlacement(value)}
          >
            {value}
          </button>
        ))}
      </div>
      <MegaMenu defaultValue="deals" openOn="click" aria-label="Deals">
        <MegaMenu.List>
          <MegaMenu.Item value="deals">
            <MegaMenu.Trigger>Deals</MegaMenu.Trigger>
            <MegaMenu.Content>
              <MegaMenu.Media placement={placement}>
                {[1, 2, 3]
                  .slice(
                    0,
                    placement === 'top' || placement === 'bottom' ? 3 : 1,
                  )
                  .map(n => (
                    <MegaMenu.Card
                      key={n}
                      href={'#card-' + n}
                      image={<div style={art} />}
                    >
                      <MegaMenu.Description>Summer</MegaMenu.Description>
                      <MegaMenu.Title>Fly to the coast</MegaMenu.Title>
                      <MegaMenu.Description>
                        Fares from 49 EUR
                      </MegaMenu.Description>
                    </MegaMenu.Card>
                  ))}
              </MegaMenu.Media>
              <MegaMenu.Body>
                <MegaMenu.Title as="h2">Deals</MegaMenu.Title>
                <MegaMenu.Grid>
                  <MegaMenu.Link
                    href="#weekend"
                    startContent={<PercentIconOutlinedRounded />}
                  >
                    Weekend fares
                  </MegaMenu.Link>
                  <MegaMenu.Link
                    href="#family"
                    startContent={<StarIconOutlinedRounded />}
                  >
                    Family offers
                  </MegaMenu.Link>
                </MegaMenu.Grid>
              </MegaMenu.Body>
            </MegaMenu.Content>
          </MegaMenu.Item>
        </MegaMenu.List>
      </MegaMenu>
    </div>
  );
}

render(<MediaDemo />);
```

## Sidebar variants

`MegaMenu.Sidebar` and `MegaMenu.GroupTitle` take a `variant`: `basic`,
`divided`, `light`, `dark` or `primary`. Category tabs in the sidebar select on
hover as well as on focus and click; the selected one shows a chevron.

```tsx
function VariantsDemo() {
  return (
    <div className="flex flex-wrap gap-4">
      {['basic', 'divided', 'light', 'dark', 'primary'].map(variant => (
        <MegaMenu key={variant} aria-label={variant}>
          <MegaMenu.Tabs
            defaultValue="a"
            className="rounded-xl border overflow-hidden"
          >
            <MegaMenu.Sidebar variant={variant}>
              <MegaMenu.GroupTitle>{variant}</MegaMenu.GroupTitle>
              <MegaMenu.TabList>
                <MegaMenu.Tab
                  value="a"
                  startContent={<AirplaneIconOutlinedRounded />}
                >
                  Flights
                </MegaMenu.Tab>
                <MegaMenu.Tab
                  value="b"
                  startContent={<CarIconOutlinedRounded />}
                >
                  Cars
                </MegaMenu.Tab>
                <MegaMenu.Tab
                  value="c"
                  startContent={<SeatIconOutlinedRounded />}
                  disabled
                >
                  Seats
                </MegaMenu.Tab>
              </MegaMenu.TabList>
            </MegaMenu.Sidebar>
          </MegaMenu.Tabs>
        </MegaMenu>
      ))}
    </div>
  );
}

render(<VariantsDemo />);
```

## Vertical

`orientation="vertical"` stacks the triggers (for a side navigation): the arrow
keys move with ArrowUp / ArrowDown, ArrowRight opens a panel, and the panel
opens beside the list.

```tsx
function VerticalDemo() {
  return (
    <div className="flex min-h-[320px]">
      <MegaMenu orientation="vertical" aria-label="Help" className="w-56">
        <MegaMenu.List>
          {['Baggage', 'Check-in', 'Special assistance'].map(title => (
            <MegaMenu.Item key={title} value={title}>
              <MegaMenu.Trigger>{title}</MegaMenu.Trigger>
              <MegaMenu.Content>
                <MegaMenu.Body>
                  <MegaMenu.Title>{title}</MegaMenu.Title>
                  <MegaMenu.Grid columns={1}>
                    <MegaMenu.Link href={'#' + title + '-rules'}>
                      Rules
                    </MegaMenu.Link>
                    <MegaMenu.Link href={'#' + title + '-faq'}>
                      Questions
                    </MegaMenu.Link>
                  </MegaMenu.Grid>
                </MegaMenu.Body>
              </MegaMenu.Content>
            </MegaMenu.Item>
          ))}
        </MegaMenu.List>
      </MegaMenu>
    </div>
  );
}

render(<VerticalDemo />);
```

## Responsive behavior

Below 768px of viewport a panel stacks its regions (sidebar, media band, body)
and the grid drops to one column. Inside a `Header` narrower than 1248px the
menu moves into the header's collapsed navigation panel: the triggers stack and
each panel opens in place under its trigger, like an accordion. Hover never
opens a panel on touch screens.

## Accessibility & Keyboard

- The menu follows the WAI-ARIA disclosure navigation pattern: each
  `MegaMenu.Trigger` is a `<button>` with `aria-expanded` and `aria-controls`
  pointing at its panel, and the panel follows the trigger in the DOM, so Tab
  goes from the trigger into the panel.
- Outside a `Header`, render the root as a landmark with `as="nav"` and an
  `aria-label`; inside `Header.Nav` the header's `<nav>` is the landmark.
- `active` on `MegaMenu.Link` sets `aria-current="page"`.
- Category tabs are a vertical `tablist`, named "Categories" by default
  (`aria-label` on `MegaMenu.TabList`).
- Icons in triggers, tabs and the link icon tile are hidden from assistive
  technology; a card's `image` is decorative too, so its text carries the
  meaning.
- Escape closes the open panel and returns focus to its trigger. A surrounding
  `Header` keeps its own menu open until a second Escape.

| Key                                          | Action                                                                             |
| -------------------------------------------- | ---------------------------------------------------------------------------------- |
| `Tab`                                        | Moves through the triggers, then into an open panel                                |
| `Enter` / `Space`                            | Opens or closes the focused trigger's panel; follows a link                        |
| `ArrowLeft` / `ArrowRight`                   | Moves between top-level triggers and links (`ArrowUp` / `ArrowDown` when vertical) |
| `ArrowDown` (`ArrowRight` when vertical)     | Opens the panel and focuses its first link or tab                                  |
| `Home` / `End`                               | Moves to the first / last top-level trigger or link                                |
| `ArrowUp` / `ArrowDown` in the category list | Selects the previous / next category                                               |
| `Escape`                                     | Closes the open panel and focuses its trigger                                      |

## API Reference

### MegaMenu {#mega-menu}

See
[Spar MegaMenu docs](https://v2.takeoffui.com/headless/docs/Components/MegaMenu)
for primitive behavior.

#### Props {#mega-menu-props}

| Name         | Type              | Default      | Description                                                                                                                                                                                                                                                  |
| ------------ | ----------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| children     | `React.ReactNode` | -            |                                                                                                                                                                                                                                                              |
| size         | `MegaMenuSize`    | 'base'       | Density scale. Emitted as `data-size` on the root; the recipe sizes the triggers and category tabs from there.                                                                                                                                               |
| defaultValue | `string`          | ''           | Initially open item for uncontrolled usage.                                                                                                                                                                                                                  |
| id           | `string`          | -            | Base id for ARIA relationships. Generated when omitted.                                                                                                                                                                                                      |
| value        | `string`          | -            | Controlled value of the open item; `''` closes every panel.                                                                                                                                                                                                  |
| disabled     | `boolean`         | false        | Disables every trigger and closes nothing that is open.                                                                                                                                                                                                      |
| orientation  | `Orientation`     | 'horizontal' | Direction of the list. Horizontal lists move between triggers with ArrowLeft / ArrowRight and open with ArrowDown; vertical lists with ArrowUp / ArrowDown and open with ArrowRight.                                                                         |
| openOn       | `MegaMenuOpenOn`  | 'hover'      | What opens a panel. With `'hover'` a mouse pointer resting on a trigger opens its panel, and leaving the menu closes it after `closeDelay`; click, Enter, Space and the arrow key toward the panel open it in both modes. Touch and pen never open on hover. |
| openDelay    | `number`          | 150          | Milliseconds the pointer rests on a trigger before its panel opens (`openOn="hover"`). Moving from one open panel's trigger to another switches at once.                                                                                                     |
| closeDelay   | `number`          | 300          | Milliseconds after the pointer leaves the menu before the open panel closes (`openOn="hover"`). Coming back within that time keeps it open.                                                                                                                  |
| className    | `string`          | -            |                                                                                                                                                                                                                                                              |

#### Events {#mega-menu-events}

| Name          | Type                      | Default | Description                                                                          |
| ------------- | ------------------------- | ------- | ------------------------------------------------------------------------------------ |
| onValueChange | `(value: string) => void` | -       | Called when a panel opens (with its item's value) or every panel closes (with `''`). |

#### Data attributes {#mega-menu-data-attributes}

| Attribute        | Applied when             | Purpose                                                         |
| ---------------- | ------------------------ | --------------------------------------------------------------- |
| data-slot="root" | Always                   | Stable selector for wrapper styling on the root slot.           |
| data-size        | Always                   | Reflects `size`; sets trigger, link and tab sizing.             |
| data-orientation | Always                   | Reflects `orientation`. Emitted by Spar.                        |
| data-state       | Always                   | `open` while any panel is open, else `closed`. Emitted by Spar. |
| data-disabled    | When `disabled` is true. | Whole menu is inert. Emitted by Spar.                           |

### MegaMenu.List {#mega-menu-list}

#### Data attributes {#mega-menu-list-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |
| data-orientation | Always       | Mirrors the root `orientation`. Emitted by Spar.      |

### MegaMenu.Item {#mega-menu-item}

#### Props {#mega-menu-item-props}

| Name       | Type                                                         | Default | Description                                                               |
| ---------- | ------------------------------------------------------------ | ------- | ------------------------------------------------------------------------- |
| children   | `React.ReactNode`                                            | -       |                                                                           |
| classNames | `Partial<Record<"root", string>>`                            | -       | Per-slot class name overrides.                                            |
| slotProps  | `Partial<Record<"root", React.HTMLAttributes<HTMLElement>>>` | -       | Per-slot HTML attribute overrides.                                        |
| value      | `string`                                                     | -       | Unique value of the item, passed to `onValueChange` when its panel opens. |
| disabled   | `boolean`                                                    | false   | Disables the item's trigger.                                              |
| className  | `string`                                                     | -       |                                                                           |

#### Data attributes {#mega-menu-item-data-attributes}

| Attribute        | Applied when | Purpose                                                              |
| ---------------- | ------------ | -------------------------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot.                |
| data-state       | Always       | `open` while the item panel is open, else `closed`. Emitted by Spar. |

### MegaMenu.Trigger {#mega-menu-trigger}

#### Props {#mega-menu-trigger-props}

| Name         | Type              | Default | Description                                                                          |
| ------------ | ----------------- | ------- | ------------------------------------------------------------------------------------ |
| children     | `React.ReactNode` | -       | The trigger's label. The chevron after it is the trigger's own.                      |
| startContent | `React.ReactNode` | -       | Content rendered before the label, typically an icon. Wrapped in the `content` slot. |
| className    | `string`          | -       |                                                                                      |

#### Data attributes {#mega-menu-trigger-data-attributes}

| Attribute             | Applied when                       | Purpose                                                              |
| --------------------- | ---------------------------------- | -------------------------------------------------------------------- |
| data-slot="root"      | Always                             | Stable selector for wrapper styling on the root slot.                |
| data-state            | Always                             | `open` while the item panel is open, else `closed`. Emitted by Spar. |
| data-disabled         | When the item or menu is disabled. | Disabled styling. Emitted by Spar.                                   |
| data-slot="content"   | When `startContent` is set.        | Wraps the leading icon.                                              |
| data-slot="label"     | Always                             | Wraps the trigger text.                                              |
| data-slot="indicator" | Always                             | The chevron; rotates while open.                                     |

### MegaMenu.Content {#mega-menu-content}

#### Props {#mega-menu-content-props}

| Name       | Type                                                         | Default | Description                                                                                                                   |
| ---------- | ------------------------------------------------------------ | ------- | ----------------------------------------------------------------------------------------------------------------------------- |
| children   | `React.ReactNode`                                            | -       |                                                                                                                               |
| classNames | `Partial<Record<"root", string>>`                            | -       | Per-slot class name overrides.                                                                                                |
| slotProps  | `Partial<Record<"root", React.HTMLAttributes<HTMLElement>>>` | -       | Per-slot HTML attribute overrides.                                                                                            |
| forceMount | `boolean`                                                    | false   | Keeps the panel in the DOM while closed (with `hidden`), e.g. so search engines and the browser's find-in-page see its links. |
| className  | `string`                                                     | -       |                                                                                                                               |

#### Data attributes {#mega-menu-content-data-attributes}

| Attribute        | Applied when | Purpose                                                              |
| ---------------- | ------------ | -------------------------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot.                |
| data-state       | Always       | `open` while the item panel is open, else `closed`. Emitted by Spar. |

### MegaMenu.Link {#mega-menu-link}

#### Props {#mega-menu-link-props}

| Name         | Type              | Default | Description                                                                                                                                                                               |
| ------------ | ----------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| children     | `React.ReactNode` | -       |                                                                                                                                                                                           |
| startContent | `React.ReactNode` | -       | Content rendered before the text, typically an icon, which the recipe frames in a small bordered tile (Figma _Sign_). Wrapped in the `content` slot and hidden from assistive technology. |
| endContent   | `React.ReactNode` | -       | Content rendered after the text, e.g. a `Badge`. Wrapped in the `content` slot.                                                                                                           |
| disabled     | `boolean`         | false   | Disables the link: drops `href`, sets `aria-disabled` and `data-disabled`, and ignores presses.                                                                                           |
| active       | `boolean`         | false   | Marks the link as the current page: sets `aria-current="page"` (unless `aria-current` is passed) and `data-active`.                                                                       |
| className    | `string`          | -       |                                                                                                                                                                                           |

#### Data attributes {#mega-menu-link-data-attributes}

| Attribute           | Applied when                               | Purpose                                                     |
| ------------------- | ------------------------------------------ | ----------------------------------------------------------- |
| data-slot="root"    | Always                                     | Stable selector for wrapper styling on the root slot.       |
| data-active         | When `active` is true.                     | Current page (with `aria-current="page"`). Emitted by Spar. |
| data-disabled       | When `disabled` is true.                   | Disabled styling; `href` is dropped. Emitted by Spar.       |
| data-slot="content" | When `startContent` / `endContent` is set. | Wraps the icon; `data-position` is `start` or `end`.        |
| data-slot="body"    | Always                                     | Wraps the label and the optional description.               |

### MegaMenu.Sidebar {#mega-menu-sidebar}

#### Props {#mega-menu-sidebar-props}

| Name      | Type                     | Default | Description                                      |
| --------- | ------------------------ | ------- | ------------------------------------------------ |
| children  | `React.ReactNode`        | -       |                                                  |
| variant   | `MegaMenuSurfaceVariant` | 'basic' | Background treatment. Emitted as `data-variant`. |
| className | `string`                 | -       |                                                  |

#### Data attributes {#mega-menu-sidebar-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |
| data-variant     | Always       | Reflects `variant` (sidebar surface).                 |

### MegaMenu.Tabs {#mega-menu-tabs}

#### Props {#mega-menu-tabs-props}

| Name         | Type                                                         | Default         | Description                                                                                                                                                                      |
| ------------ | ------------------------------------------------------------ | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| children     | `React.ReactNode`                                            | -               |                                                                                                                                                                                  |
| classNames   | `Partial<Record<"root", string>>`                            | -               | Per-slot class name overrides.                                                                                                                                                   |
| slotProps    | `Partial<Record<"root", React.HTMLAttributes<HTMLElement>>>` | -               | Per-slot HTML attribute overrides.                                                                                                                                               |
| defaultValue | `string`                                                     | First tab value | Uncontrolled initial tab selection. When omitted (and `value` is not set), the first tab in DOM order is selected without calling `onValueChange`.                               |
| id           | `string`                                                     | -               | Custom base ID for ARIA relationships. If not provided, one will be generated automatically. Sub-element IDs are derived as `${id}-trigger-${value}` and `${id}-panel-${value}`. |
| value        | `string`                                                     | -               | Controlled selected tab value                                                                                                                                                    |
| className    | `string`                                                     | -               |                                                                                                                                                                                  |

#### Events {#mega-menu-tabs-events}

| Name          | Type                      | Default | Description                                                                                                                                                                                                                  |
| ------------- | ------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| onValueChange | `(value: string) => void` | -       | Callback when the selected tab changes through user interaction (click, keyboard activation or `select()`). Not called for the automatic first-tab selection on mount, nor when the already selected tab is activated again. |

#### Data attributes {#mega-menu-tabs-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### MegaMenu.TabList {#mega-menu-tab-list}

#### Props {#mega-menu-tab-list-props}

| Name       | Type              | Default      | Description                           |
| ---------- | ----------------- | ------------ | ------------------------------------- |
| children   | `React.ReactNode` | -            |                                       |
| aria-label | `string`          | 'Categories' | Accessible name of the category list. |
| className  | `string`          | -            |                                       |

#### Data attributes {#mega-menu-tab-list-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### MegaMenu.Tab {#mega-menu-tab}

#### Props {#mega-menu-tab-props}

| Name         | Type              | Default | Description                                                                          |
| ------------ | ----------------- | ------- | ------------------------------------------------------------------------------------ |
| children     | `React.ReactNode` | -       | The tab's label. The chevron after it (shown while selected) is the tab's own.       |
| startContent | `React.ReactNode` | -       | Content rendered before the label, typically an icon. Wrapped in the `content` slot. |
| value        | `string`          | -       | Unique identifier for the tab                                                        |
| disabled     | `boolean`         | -       |                                                                                      |
| className    | `string`          | -       |                                                                                      |

#### Data attributes {#mega-menu-tab-data-attributes}

| Attribute             | Applied when | Purpose                                                               |
| --------------------- | ------------ | --------------------------------------------------------------------- |
| data-slot="root"      | Always       | Stable selector for wrapper styling on the root slot.                 |
| data-state            | Always       | `active` for the selected category, else `inactive`. Emitted by Spar. |
| data-slot="indicator" | Always       | The trailing chevron, shown while selected.                           |

### MegaMenu.TabPanel {#mega-menu-tab-panel}

#### Props {#mega-menu-tab-panel-props}

| Name       | Type                                                         | Default | Description                                     |
| ---------- | ------------------------------------------------------------ | ------- | ----------------------------------------------- |
| children   | `React.ReactNode`                                            | -       |                                                 |
| classNames | `Partial<Record<"root", string>>`                            | -       | Per-slot class name overrides.                  |
| slotProps  | `Partial<Record<"root", React.HTMLAttributes<HTMLElement>>>` | -       | Per-slot HTML attribute overrides.              |
| value      | `string`                                                     | -       | Unique identifier matching a TabsTrigger value  |
| forceMount | `boolean`                                                    | false   | Force content to remain mounted when not active |
| className  | `string`                                                     | -       |                                                 |

#### Data attributes {#mega-menu-tab-panel-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### MegaMenu.Media {#mega-menu-media}

#### Props {#mega-menu-media-props}

| Name      | Type                     | Default | Description                                             |
| --------- | ------------------------ | ------- | ------------------------------------------------------- |
| children  | `React.ReactNode`        | -       |                                                         |
| placement | `MegaMenuMediaPlacement` | 'start' | Position in the panel row. Emitted as `data-placement`. |
| className | `string`                 | -       |                                                         |

#### Data attributes {#mega-menu-media-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |
| data-placement   | Always       | Reflects `placement` (image position).                |

### MegaMenu.Body {#mega-menu-body}

#### Data attributes {#mega-menu-body-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### MegaMenu.Title {#mega-menu-title}

#### Data attributes {#mega-menu-title-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### MegaMenu.Description {#mega-menu-description}

#### Data attributes {#mega-menu-description-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### MegaMenu.Grid {#mega-menu-grid}

#### Props {#mega-menu-grid-props}

| Name      | Type                  | Default | Description                                                              |
| --------- | --------------------- | ------- | ------------------------------------------------------------------------ |
| children  | `React.ReactNode`     | -       |                                                                          |
| columns   | `MegaMenuGridColumns` | 2       | Number of columns. Emitted as `data-columns`; narrow panels drop to one. |
| className | `string`              | -       |                                                                          |

#### Data attributes {#mega-menu-grid-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |
| data-columns     | Always       | Reflects `columns`.                                   |

### MegaMenu.Group {#mega-menu-group}

#### Data attributes {#mega-menu-group-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |

### MegaMenu.GroupTitle {#mega-menu-group-title}

#### Props {#mega-menu-group-title-props}

| Name      | Type                     | Default | Description                                      |
| --------- | ------------------------ | ------- | ------------------------------------------------ |
| children  | `React.ReactNode`        | -       |                                                  |
| variant   | `MegaMenuSurfaceVariant` | 'basic' | Background treatment. Emitted as `data-variant`. |
| className | `string`                 | -       |                                                  |

#### Data attributes {#mega-menu-group-title-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |
| data-variant     | Always       | Reflects `variant`.                                   |

### MegaMenu.Card {#mega-menu-card}

#### Props {#mega-menu-card-props}

| Name      | Type              | Default | Description                                                                                                                                                 |
| --------- | ----------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| children  | `React.ReactNode` | -       |                                                                                                                                                             |
| image     | `React.ReactNode` | -       | Background image of the card, usually an `<img alt="">`. Wrapped in the `image` slot, which covers the card behind a dark scrim so the text stays readable. |
| className | `string`          | -       |                                                                                                                                                             |

#### Data attributes {#mega-menu-card-data-attributes}

| Attribute         | Applied when         | Purpose                                               |
| ----------------- | -------------------- | ----------------------------------------------------- |
| data-slot="root"  | Always               | Stable selector for wrapper styling on the root slot. |
| data-slot="image" | When `image` is set. | The card image.                                       |
| data-slot="body"  | Always               | Wraps the card text.                                  |

### Type Definitions {#mega-menu-type-definitions}

| Name                   | Definition                                               |
| ---------------------- | -------------------------------------------------------- |
| MegaMenuSize           | `'small' \| 'base' \| 'large'`                           |
| Orientation            | `'vertical' \| 'horizontal'`                             |
| MegaMenuOpenOn         | `'hover' \| 'click'`                                     |
| MegaMenuSurfaceVariant | `'basic' \| 'divided' \| 'light' \| 'dark' \| 'primary'` |
| MegaMenuMediaPlacement | `'start' \| 'end' \| 'top' \| 'bottom'`                  |
| MegaMenuGridColumns    | `1 \| 2 \| 3`                                            |
