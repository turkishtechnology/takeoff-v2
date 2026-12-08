---
title: Right-to-left
description:
  How Takeoff components follow the text direction, how to switch an app to
  right-to-left, and which values are direction-relative.
sidebar_label: Right-to-left
slug: /foundations/right-to-left
---

# Right-to-left

Takeoff components lay out along the text direction of the page. In a
right-to-left page (Arabic is the language this was built for) the layout, the
directional icons and the keyboard all mirror, with no per-component prop.

Every live example on this site has an **RTL** switch in its code header. It
flips the whole site, so you can check any component in both directions.

## Turn it on

Give the provider a `dir`. It writes the value to `<html dir>`, which is where
both the page and portalled content (dialogs, drawers, popovers, toasts) take
their direction from:

```tsx
<TakeoffSparProvider locale="ar" dir="rtl">
  {children}
</TakeoffSparProvider>
```

Setting `<html dir="rtl">` yourself works the same way, and is what a
server-rendered app should do so the first paint is already mirrored. The
provider's `dir` is optional: without it the document's direction is left alone.

A `dir="rtl"` on any element also works for the part of the page inside it.
Popovers, tooltips, dropdown menus and selects opened from there carry the
direction over to their portalled content. A dialog, drawer or toast has no
anchor to take it from and follows the document.

## What follows the direction

| Area             | In a right-to-left page                                                                                                                                                    |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Layout           | Paddings, borders, radii and offsets that describe a start or end edge swap sides. Switch thumbs, Slider rails, Stepper rails and Tabs indicators run from the right.      |
| Icons            | The built-in chevrons and arrows that mean "next", "previous", "back" or "expand" point the other way (Pagination, Carousel, Sidebar, Breadcrumb, Tree View, Table, Chat). |
| Arrow keys       | `ArrowLeft` moves to the next tab, radio, toggle, step, slide or menu item, and `ArrowRight` to the previous one. In Tree View `ArrowLeft` expands a branch.               |
| Slider           | The smallest value is on the right. A track press, a drag and the horizontal arrow keys all follow that. A vertical slider is unaffected.                                  |
| Calendar         | The grid, its navigation and its arrow keys mirror. It takes the direction from its own `dir`, then the provider, then the page.                                           |
| Floating content | `align="start"` and `align="end"` on Popover, Tooltip, Dropdown and Select resolve against the direction.                                                                  |

## Direction-relative values

`left` and `right` name a side of the screen and mean the same thing in every
direction. Where a component should follow the direction instead, use the
`start` / `end` values:

| Component | Prop        | Physical        | Follows the direction                                |
| --------- | ----------- | --------------- | ---------------------------------------------------- |
| Drawer    | `placement` | `left`, `right` | `start`, `end`                                       |
| Table     | `sticky`    | `left`, `right` | `start`, `end`                                       |
| Toast     | `placement` | (none)          | `top-start`, `top-end`, `bottom-start`, `bottom-end` |
| Table     | `align`     | (none)          | `start`, `end`                                       |

A Table that renders in both directions should pin with `start` / `end`: a
`left` pin stays a physical offset, which only suits a left-to-right table.

## What stays the same on purpose

- **One-time codes.** OTP Input keeps its first box on the left: a code is a
  number, and numbers read left to right in every script.
- **Times.** Time Picker keeps the hour on the left of the minute, as on a
  clock, and its dial is not mirrored.
- **Phone dial codes.** Phone Input shows `+90` with the plus sign in front in
  both directions.
- **Color Picker area.** The saturation and brightness plane is a picture, not
  text, so it and its arrow keys are not mirrored. The hue and alpha rails are
  sliders and do run from the right.
- **Vertical controls.** A vertical Slider, vertical Tabs and the vertical arrow
  keys do not depend on the direction.
- **Your own icons.** Only the built-in directional glyphs are mirrored. An icon
  you pass in is rendered as given, except inside the parts listed above, which
  mirror any `svg` they hold.

## Not covered yet

- Number systems and calendars other than the Gregorian one with Western digits.
  Calendar accepts `numerals` and a `locale`, but Persian and Urdu conventions
  have not been reviewed.
- Decorative motion (Skeleton shimmer, the indeterminate Progress bar, Flight
  Loader) keeps its left-to-right travel.
- Direction is read from the `dir` attribute. A CSS `direction` property set
  without a matching `dir` attribute is not supported: styles follow the
  attribute, and the two would disagree.
