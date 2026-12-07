# Anchor

`Anchor` is an in-page table of contents. It renders a `<nav>` landmark with a
list of links to sections of the page and follows the scroll position (scroll
spy): the link of the section in view is highlighted and carries
`aria-current="location"`. Pressing a link scrolls its section smoothly into
place, moves focus to it and writes the hash into the URL.

## Usage

```tsx
import { Anchor } from '@takeoff-ui/react-spar';
```

```tsx
<Anchor>
  <Anchor.Link />
  <Anchor.Group>
    <Anchor.Link />
  </Anchor.Group>
</Anchor>
```

Each `Anchor.Link` points at a section with a fragment `href` (`#install`); the
section is the element with that `id`. The landmark is named "On this page" by
default; pass `aria-label` to change it.

## Playground

When the sections scroll inside an element rather than the page, pass
`getContainer` returning that element. Keep the function stable (`useCallback`)
so the anchor does not re-subscribe on every render.

```tsx
const sections = [
  { id: 'overview', title: 'Overview' },
  { id: 'baggage', title: 'Baggage' },
  { id: 'cabin', title: 'Cabin baggage' },
  { id: 'checked', title: 'Checked baggage' },
  { id: 'seats', title: 'Seat selection' },
  { id: 'meals', title: 'Meals' },
];

function PlaygroundDemo() {
  const containerRef = React.useRef(null);
  const getContainer = React.useCallback(() => containerRef.current, []);

  return (
    <div style={{ display: 'flex', gap: 32, width: '100%' }}>
      <div
        ref={containerRef}
        style={{ flex: 1, height: 320, overflowY: 'auto' }}
      >
        {sections.map(section => (
          <section
            key={section.id}
            id={section.id}
            style={{ minHeight: 240, paddingBottom: 24 }}
          >
            <h3 style={{ margin: 0 }}>{section.title}</h3>
            <p>Content for {section.title.toLowerCase()}.</p>
          </section>
        ))}
      </div>
      <Anchor getContainer={getContainer} hashMode="none">
        <Anchor.Link href="#overview">Overview</Anchor.Link>
        <Anchor.Link href="#baggage">Baggage</Anchor.Link>
        <Anchor.Group>
          <Anchor.Link href="#cabin">Cabin baggage</Anchor.Link>
          <Anchor.Link href="#checked">Checked baggage</Anchor.Link>
        </Anchor.Group>
        <Anchor.Link href="#seats">Seat selection</Anchor.Link>
        <Anchor.Link href="#meals">Meals</Anchor.Link>
      </Anchor>
    </div>
  );
}

render(<PlaygroundDemo />);
```

## Sizes

`size` sets the padding and the type scale: `large` (16px text), `base` (14px,
the default) and `small` (12px). Links in a group are one step smaller.

```tsx
function SizesDemo() {
  return (
    <div style={{ display: 'flex', gap: 48, flexWrap: 'wrap' }}>
      {['large', 'base', 'small'].map(size => (
        <Anchor
          key={size}
          size={size}
          value="#size-install"
          aria-label={size + ' anchor'}
        >
          <Anchor.Link href="#size-intro">Introduction</Anchor.Link>
          <Anchor.Link href="#size-install">Installation</Anchor.Link>
          <Anchor.Link href="#size-usage">Usage</Anchor.Link>
        </Anchor>
      ))}
    </div>
  );
}

render(<SizesDemo />);
```

## Placement

`placement="end"` moves the track and the indicator after the links and aligns
the links to that side, for a table of contents on the right of the content.

```tsx
function PlacementDemo() {
  return (
    <div style={{ display: 'flex', gap: 48, flexWrap: 'wrap' }}>
      {['start', 'end'].map(placement => (
        <Anchor
          key={placement}
          placement={placement}
          value="#place-install"
          aria-label={placement + ' anchor'}
        >
          <Anchor.Link href="#place-intro">Introduction</Anchor.Link>
          <Anchor.Link href="#place-install">Installation</Anchor.Link>
          <Anchor.Link href="#place-usage">Usage</Anchor.Link>
        </Anchor>
      ))}
    </div>
  );
}

render(<PlacementDemo />);
```

## Nested links

Put the links of sub-sections in an `Anchor.Group` right after the link of their
parent section. Groups are indented, use the smaller nested type scale, and can
nest further. The indicator of a nested link still sits on the root track.

```tsx
function NestedDemo() {
  return (
    <Anchor value="#nest-props" aria-label="API sections">
      <Anchor.Link href="#nest-overview">Overview</Anchor.Link>
      <Anchor.Link href="#nest-api">API</Anchor.Link>
      <Anchor.Group>
        <Anchor.Link href="#nest-props">Props</Anchor.Link>
        <Anchor.Link href="#nest-events">Events</Anchor.Link>
        <Anchor.Link href="#nest-slots">Slots</Anchor.Link>
      </Anchor.Group>
      <Anchor.Link href="#nest-faq">FAQ</Anchor.Link>
    </Anchor>
  );
}

render(<NestedDemo />);
```

## Content and disabled links

`startContent` and `endContent` place an icon or a count beside the label. They
are hidden from assistive technology, so put anything they mean into the label.
A `disabled` link keeps its place but cannot be focused or pressed.

```tsx
function ContentDemo() {
  return (
    <Anchor aria-label="Inbox folders" value="#content-inbox">
      <Anchor.Link href="#content-inbox" endContent="12">
        Inbox
      </Anchor.Link>
      <Anchor.Link href="#content-sent">Sent</Anchor.Link>
      <Anchor.Link href="#content-archive" disabled>
        Archive
      </Anchor.Link>
    </Anchor>
  );
}

render(<ContentDemo />);
```

## Scroll behavior

- **Activation line.** A section becomes current once its top reaches `offset`
  px below the top of the container (plus a `bounds` tolerance, 5px by default).
  Set `offset` to the height of a sticky header; a link press scrolls its
  section to the same line.
- **End of the page.** When the container cannot scroll further, the last
  section on screen becomes current even if it never reaches the line.
- **Link press.** The pressed section stays current until the scroll settles, so
  the highlight does not run through the sections in between. Scrolling is
  instant when the user prefers reduced motion, or with `scrollBehavior="auto"`.
- **History.** `hashMode` decides how the hash is written: `push` (the default,
  Back returns to the previous section), `replace` or `none`.
- **Controlled.** `value` decides which link is current; the spy keeps reporting
  through `onValueChange`, so storing the reported value gives the default
  behavior and ignoring it pins a link. `''` means no section is current.

## Accessibility

- The root is a `<nav>` landmark (default name "On this page") holding a list;
  groups are nested lists.
- The current link carries `aria-current="location"`.
- A link press moves focus to the section (adding `tabindex="-1"` when it is not
  focusable), so the next Tab continues from there as with a native jump.
- Modified clicks (open in a new tab or window) keep the browser's behavior.

## API Reference

### Anchor {#anchor}

#### Props {#anchor-props}

| Name           | Type                                                             | Default        | Description                                                                                                                                                                                                              |
| -------------- | ---------------------------------------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| children       | `React.ReactNode`                                                | -              | `Anchor.Link` and `Anchor.Group` elements. Rendered inside the `list` slot (`<ul>`).                                                                                                                                     |
| size           | `AnchorSize`                                                     | 'base'         | Density scale. Emitted as `data-size` on the root; the recipe sizes every link from there.                                                                                                                               |
| placement      | `AnchorPlacement`                                                | 'start'        | Side of the track and the indicator. Emitted as `data-placement`.                                                                                                                                                        |
| aria-label     | `string`                                                         | 'On this page' | Accessible name of the navigation landmark.                                                                                                                                                                              |
| classNames     | `Partial<Record<AnchorSlot, string>>`                            | -              | Per-slot class name overrides.                                                                                                                                                                                           |
| slotProps      | `Partial<Record<AnchorSlot, React.HTMLAttributes<HTMLElement>>>` | -              | Per-slot HTML attribute overrides.                                                                                                                                                                                       |
| defaultValue   | `string`                                                         | ''             | Initial current section for uncontrolled usage. The scroll spy replaces it on the first measurement.                                                                                                                     |
| value          | `string`                                                         | -              | Controlled `href` of the current section (e.g. `'#install'`; `''` for none). The scroll spy keeps reporting through `onValueChange`; while `value` is set it decides which link reads as current.                        |
| offset         | `number`                                                         | 0              | Distance in px from the top of the container to the activation line. A section becomes current once its top crosses the line, and a link press scrolls its section to the line. Set it to the height of a sticky header. |
| bounds         | `number`                                                         | 5              | Tolerance in px below the activation line within which a section already counts as reached.                                                                                                                              |
| getContainer   | `() => AnchorContainer \| null`                                  | () => window   | Returns the scroll container holding the sections.                                                                                                                                                                       |
| scrollBehavior | `"smooth" \| "auto"`                                             | 'smooth'       | How a link press scrolls. `'smooth'` falls back to `'auto'` when the user prefers reduced motion.                                                                                                                        |
| hashMode       | `AnchorHashMode`                                                 | 'push'         | How a link press writes its hash into the browser history.                                                                                                                                                               |
| className      | `string`                                                         | -              | Appends custom classes to the root slot of this part.                                                                                                                                                                    |

#### Events {#anchor-events}

| Name          | Type                      | Default | Description                                                                                                                                    |
| ------------- | ------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| onValueChange | `(value: string) => void` | -       | Called when the current section changes: as the container scrolls past a section, or when a link is pressed. `''` means no section is current. |

#### Data attributes {#anchor-data-attributes}

| Attribute        | Applied when | Purpose                                                                                             |
| ---------------- | ------------ | --------------------------------------------------------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot.                                               |
| data-slot="list" | Always       | The `<ul>` holding the links; draws the track.                                                      |
| data-size        | Always       | Reflects the resolved `size` prop (`small` \| `base` \| `large`).                                   |
| data-placement   | Always       | Reflects the resolved `placement` prop (`start` \| `end`): the side of the track and the indicator. |

### Anchor.Link {#anchor-link}

#### Props {#anchor-link-props}

| Name         | Type                                                                 | Default | Description                                                                                                                                                  |
| ------------ | -------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| children     | `React.ReactNode`                                                    | -       | Link text. Rendered inside the `label` slot.                                                                                                                 |
| startContent | `React.ReactNode`                                                    | -       | Content rendered before the label, typically an icon. Wrapped in the `content` slot and hidden from assistive technology.                                    |
| endContent   | `React.ReactNode`                                                    | -       | Content rendered after the label, such as a count. Wrapped in the `content` slot and hidden from assistive technology: put anything it means into the label. |
| classNames   | `Partial<Record<AnchorLinkSlot, string>>`                            | -       | Per-slot class name overrides.                                                                                                                               |
| slotProps    | `Partial<Record<AnchorLinkSlot, React.HTMLAttributes<HTMLElement>>>` | -       | Per-slot HTML attribute overrides.                                                                                                                           |
| disabled     | `boolean`                                                            | false   | Makes the link inert: it loses `href`, is skipped by Tab, and carries `aria-disabled` and `data-disabled`.                                                   |
| href         | `string`                                                             | -       | In-page target as a fragment (`'#install'`). Hrefs that are not fragments navigate as plain links and never become current.                                  |
| className    | `string`                                                             | -       | Appends custom classes to the root slot of this part.                                                                                                        |

#### Data attributes {#anchor-link-data-attributes}

| Attribute           | Applied when                         | Purpose                                                                                     |
| ------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------- |
| data-slot="root"    | Always                               | Stable selector for wrapper styling on the root slot.                                       |
| data-slot="item"    | Always                               | The `<li>` around the part (`tk-anchor-item`).                                              |
| data-slot="content" | `startContent` / `endContent` is set | The `aria-hidden` wrapper around the start or end content.                                  |
| data-slot="label"   | Always                               | The link text.                                                                              |
| data-active         | Its section is current               | Set by Spar next to `aria-current="location"`; the recipe draws the pill and the indicator. |
| data-disabled       | `disabled` is set                    | Set by Spar next to `aria-disabled`; the link has no `href`.                                |

### Anchor.Group {#anchor-group}

#### Data attributes {#anchor-group-data-attributes}

| Attribute        | Applied when | Purpose                                               |
| ---------------- | ------------ | ----------------------------------------------------- |
| data-slot="root" | Always       | Stable selector for wrapper styling on the root slot. |
| data-slot="item" | Always       | The `<li>` around the part (`tk-anchor-item`).        |

### Type Definitions {#anchor-type-definitions}

| Name            | Definition                                 |
| --------------- | ------------------------------------------ |
| AnchorSize      | `'small' \| 'base' \| 'large'`             |
| AnchorPlacement | `'start' \| 'end'`                         |
| AnchorSlot      | `'root' \| 'list'`                         |
| AnchorContainer | `HTMLElement \| Window`                    |
| AnchorHashMode  | `'push' \| 'replace' \| 'none'`            |
| AnchorLinkSlot  | `'root' \| 'item' \| 'content' \| 'label'` |
| AnchorGroupSlot | `'root' \| 'item'`                         |
