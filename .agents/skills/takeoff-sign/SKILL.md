---
name: takeoff-sign
description:
  Use the Sign component from @takeoff-ui/react-spar to show a compact icon in a
  coloured box — info / success / warning / danger statuses with default icons,
  palette colours for a custom icon, five appearances, seven sizes, square or
  round. Use whenever building, importing, styling, or fixing a status icon,
  icon badge, icon tile, theme icon or coloured icon container in a Takeoff /
  Spar React app.
---

# Sign — @takeoff-ui/react-spar

Use `Sign` to mark a status or a category with an icon in a coloured box. It is
a standalone Takeoff component rather than a Spar primitive: one `span` with no
state and no keyboard behavior.

**When to use:** A status or category icon beside text — list rows, card
headers, alerts, result screens. Not this — use `takeoff-badge` for a text label
or count, `takeoff-avatar` for a person, and `takeoff-button` (icon-only) for
anything clickable.

## Quick start

```tsx
import { Sign } from '@takeoff-ui/react-spar';
import { FlashIconFilledRounded } from '@takeoff-icons/react/flash';

<Sign variant="success" />;

<Sign variant="purple" appearance="filledLight" size="large" rounded>
  <FlashIconFilledRounded />
</Sign>;
```

## Anatomy

```tsx
<Sign>{/* optional icon */}</Sign>
```

No compound parts: the icon is `children`. A status variant draws its own icon
when there are no children; children replace it on every variant.

## Common patterns

```tsx
// Status beside text — decorative, the text carries the meaning.
<li><Sign variant="warning" size="small" /> Seat not confirmed</li>

// The sign itself carries the meaning: name it.
<Sign variant="danger" aria-label="Payment failed" />

// Your own icon in a palette colour.
<Sign variant="teal" appearance="outlinedLight"><PlaneIconFilledRounded /></Sign>

// On a dark surface or a photo.
<Sign variant="white" appearance="filledLight">…</Sign>
<Sign variant="darkOverlay">…</Sign>
```

## Key props

| Prop         | Type                                                                                         | Default    | Notes                                                                                                                                          |
| ------------ | -------------------------------------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `variant`    | `'info' \| 'success' \| 'warning' \| 'danger' \| 'primary' \| 'secondary' \| 'neutral' \| …` | `'info'`   | The four statuses draw a default icon. Also `verified`, `purple`, `cyan`, `business`, `teal`, `white`, `black`, `whiteOverlay`, `darkOverlay`. |
| `appearance` | `'filled' \| 'filledLight' \| 'light' \| 'outlined' \| 'outlinedLight'`                      | `'filled'` | The box treatment (Figma `type`). The overlays ignore it.                                                                                      |
| `size`       | `'xxsmall' \| 'xsmall' \| 'small' \| 'base' \| 'large' \| 'xlarge' \| 'xxlarge'`             | `'base'`   | 16 / 20 / 24 / 32 / 40 / 48 / 64 px; the icon and radius scale with it.                                                                        |
| `rounded`    | `boolean`                                                                                    | `false`    | Circle instead of a rounded square.                                                                                                            |
| `aria-label` | `string`                                                                                     | —          | Turns the decorative sign into `role="img"` with that name.                                                                                    |
| `as`         | `ElementType`                                                                                | `'span'`   | Render as another element.                                                                                                                     |
| `classNames` | `Partial<Record<'root' \| 'icon', string>>`                                                  | —          | Extra classes on the box or the icon wrapper.                                                                                                  |
| `slotProps`  | `SlotPropsMap<'root' \| 'icon'>`                                                             | —          | Per-slot HTML attributes and styles.                                                                                                           |

## Accessibility

- Decorative by default (`aria-hidden="true"`): put the meaning in nearby text.
- With `aria-label` / `aria-labelledby` the sign is `role="img"` and is
  announced once; the inner icon stays `aria-hidden`.
- Do not rely on colour alone — pair a status sign with text or a label.

Read `references/full-docs.md` for all props, examples, slots, data attributes,
and type definitions.

## Source

- Docs: `apps/docs/docs/components/sign.mdx`
- Component: `packages/react-spar/src/components/sign/`
