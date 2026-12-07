# Sign

`Sign` is a compact icon in a coloured box. It marks a status or a category next
to text — in a list row, a card header, an alert or a result screen. It is pure
markup with no state or keyboard handling.

## Usage

```tsx
import { Sign } from '@takeoff-ui/react-spar';
```

```tsx
<Sign />
```

A status variant draws its own icon; for any other colour, pass the icon as
children.

## Playground

```tsx
function PlaygroundDemo() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Sign variant="info" />
      <Sign variant="success" appearance="filledLight" />
      <Sign variant="warning" appearance="outlinedLight" rounded />
      <Sign variant="danger" appearance="light" size="large" />
      <Sign variant="purple" appearance="filled" size="xlarge">
        <FlashIconFilledRounded />
      </Sign>
    </div>
  );
}

render(<PlaygroundDemo />);
```

## Statuses

`info` (the default), `success`, `warning` and `danger` draw a default icon:
info, check circle, warning triangle and alert circle. Children replace it.

`appearance` picks the box: `filled` (the default) is a solid box with a light
icon; `filledLight` a tinted box with a matching border; `outlinedLight` a light
box with a coloured border; `light` a light box with no border; `outlined` a
transparent box with a neutral border.

```tsx
const statuses = ['info', 'success', 'warning', 'danger'];
const appearances = [
  'outlined',
  'light',
  'outlinedLight',
  'filledLight',
  'filled',
];

function StatusesDemo() {
  return (
    <div
      className="grid gap-3"
      style={{ gridTemplateColumns: 'auto repeat(4, max-content)' }}
    >
      {appearances.map(appearance => (
        <React.Fragment key={appearance}>
          <code className="self-center">{appearance}</code>
          {statuses.map(variant => (
            <Sign key={variant} variant={variant} appearance={appearance} />
          ))}
        </React.Fragment>
      ))}
    </div>
  );
}

render(<StatusesDemo />);
```

## Colours with your own icon

`primary`, `secondary`, `neutral`, `verified`, `purple`, `cyan`, `business`,
`teal` and `black` have no default icon — pass one as children. Any `svg`, icon
component or `img` works; the box sizes it.

```tsx
const palette = [
  'primary',
  'secondary',
  'neutral',
  'verified',
  'purple',
  'cyan',
  'business',
  'teal',
  'black',
];
const appearances = [
  'outlined',
  'light',
  'outlinedLight',
  'filledLight',
  'filled',
];

function PaletteDemo() {
  return (
    <div
      className="grid gap-3"
      style={{ gridTemplateColumns: 'auto repeat(9, max-content)' }}
    >
      {appearances.map(appearance => (
        <React.Fragment key={appearance}>
          <code className="self-center">{appearance}</code>
          {palette.map(variant => (
            <Sign key={variant} variant={variant} appearance={appearance}>
              <FlashIconFilledRounded />
            </Sign>
          ))}
        </React.Fragment>
      ))}
    </div>
  );
}

render(<PaletteDemo />);
```

## On dark surfaces

`white` is made for dark backgrounds and supports every appearance.
`whiteOverlay` and `darkOverlay` are translucent boxes for photos and coloured
surfaces; they have a single look and ignore `appearance`.

```tsx
const appearances = [
  'outlined',
  'light',
  'outlinedLight',
  'filledLight',
  'filled',
];

function DarkDemo() {
  return (
    <div
      className="flex flex-wrap items-center gap-3 rounded-lg p-6"
      style={{ background: 'var(--background-darkest)' }}
    >
      {appearances.map(appearance => (
        <Sign key={appearance} variant="white" appearance={appearance}>
          <PlaneIconFilledRounded />
        </Sign>
      ))}
      <Sign variant="whiteOverlay">
        <PlaneIconFilledRounded />
      </Sign>
      <Sign variant="darkOverlay">
        <PlaneIconFilledRounded />
      </Sign>
    </div>
  );
}

render(<DarkDemo />);
```

## Sizes and shape

`size` runs from `xxsmall` (16px) through `xsmall` (20px), `small` (24px),
`base` (32px, the default), `large` (40px) and `xlarge` (48px) to `xxlarge`
(64px); the icon and the corner radius scale with it. `rounded` makes the box a
circle.

```tsx
const sizes = [
  'xxlarge',
  'xlarge',
  'large',
  'base',
  'small',
  'xsmall',
  'xxsmall',
];

function SizesDemo() {
  return (
    <div className="flex flex-col gap-4">
      {[false, true].map(rounded => (
        <div
          key={String(rounded)}
          className="flex flex-wrap items-center gap-4"
        >
          {sizes.map(size => (
            <Sign
              key={size}
              variant="success"
              appearance="filledLight"
              size={size}
              rounded={rounded}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

render(<SizesDemo />);
```

## Accessibility

- A sign is decorative by default: it renders `aria-hidden="true"`, because the
  text beside it carries the meaning (the first row below).
- When the sign itself carries information, give it an `aria-label` (or
  `aria-labelledby`). It then renders `role="img"` and is announced once with
  that name (the second row).
- The icon inside is always `aria-hidden`, so an icon's own title is never read
  twice.
- Colour alone should not carry the meaning: pair a status sign with text or a
  label.

```tsx
function AccessibilityDemo() {
  return (
    <ul className="flex list-none flex-col gap-3 p-0">
      <li className="flex items-center gap-3">
        <Sign variant="success" size="small" />
        Payment received
      </li>
      <li className="flex items-center gap-3">
        <Sign
          variant="primary"
          appearance="filledLight"
          size="small"
          aria-label="Favourite"
        >
          <StarIconFilledRounded />
        </Sign>
        IST → LHR, 14 March
      </li>
    </ul>
  );
}

render(<AccessibilityDemo />);
```

## API Reference

### Sign {#sign}

#### Props {#sign-props}

| Name       | Type                                                           | Default  | Description                                                                               |
| ---------- | -------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------- |
| children   | `React.ReactNode`                                              | -        | The icon — an `svg`, icon component or `img`. Replaces the status variant's default icon. |
| variant    | `SignVariant`                                                  | 'info'   | Colour. `info`, `success`, `warning` and `danger` draw a default icon.                    |
| appearance | `SignAppearance`                                               | 'filled' | Container treatment.                                                                      |
| size       | `SignSize`                                                     | 'base'   | Box size.                                                                                 |
| rounded    | `boolean`                                                      | false    | Fully rounded (circular) box.                                                             |
| classNames | `Partial<Record<SignSlot, string>>`                            | -        | Per-slot class name overrides.                                                            |
| slotProps  | `Partial<Record<SignSlot, React.HTMLAttributes<HTMLElement>>>` | -        | Per-slot HTML attribute overrides.                                                        |
| className  | `string`                                                       | -        | Appends custom classes to the root slot.                                                  |

#### Data attributes {#sign-data-attributes}

| Attribute        | Applied when                         | Purpose                                                                                                          |
| ---------------- | ------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| data-slot="root" | Always                               | Stable selector for wrapper styling on the root slot.                                                            |
| data-variant     | Always                               | Reflects the resolved `variant` prop.                                                                            |
| data-type        | Always                               | Reflects the resolved `appearance` prop (`filled` \| `filledLight` \| `light` \| `outlined` \| `outlinedLight`). |
| data-size        | Always                               | Reflects the resolved `size` prop (`xxsmall` … `xxlarge`).                                                       |
| data-rounded     | `rounded` is true                    | Fully rounded (circular) box.                                                                                    |
| data-slot="icon" | A default or custom icon is rendered | The `aria-hidden` icon wrapper, sized per `size`.                                                                |

### Type Definitions {#sign-type-definitions}

| Name           | Definition                                                                                                                                                                                                      |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SignVariant    | `\| 'info' \| 'success' \| 'warning' \| 'danger' \| 'primary' \| 'secondary' \| 'neutral' \| 'verified' \| 'purple' \| 'cyan' \| 'business' \| 'teal' \| 'white' \| 'black' \| 'whiteOverlay' \| 'darkOverlay'` |
| SignAppearance | `'filled' \| 'filledLight' \| 'light' \| 'outlined' \| 'outlinedLight'`                                                                                                                                         |
| SignSize       | `'xxsmall' \| 'xsmall' \| 'small' \| 'base' \| 'large' \| 'xlarge' \| 'xxlarge'`                                                                                                                                |
| SignSlot       | `'root' \| 'icon'`                                                                                                                                                                                              |

## When to use

A status or category icon beside text — list rows, card headers, alerts, result
screens. Not this — use `takeoff-badge` for a text label or count,
`takeoff-avatar` for a person, and `takeoff-button` (icon-only) for anything
clickable.
