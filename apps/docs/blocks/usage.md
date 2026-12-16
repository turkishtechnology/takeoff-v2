---
title: Using a block
description:
  Set up Takeoff React, copy the files of a block and connect your own data.
sidebar_label: Using a block
---

# Using a block

1. Set up Takeoff React as described in [Installation](/docs/installation), and
   add the icons with `pnpm add @takeoff-icons/react`.
2. On the block's page, choose how you write styles, then copy every file shown
   in the code panel into one folder.
3. Replace the sample data at the top of the file with your own.

## Styling

Each block has three versions with the same markup and the same look:

- **CSS Modules**: class names are local to the block. Vite and Next.js support
  them without setup.
- **CSS**: one plain stylesheet. Class names start with the block's name, so
  they do not clash with yours.
- **Tailwind**: Tailwind v4 classes in the markup, and no stylesheet.

The styles only hold the layout and the few parts Takeoff has no component for.
Every colour, space and text size in them is a Takeoff token, so the block
follows your theme and dark mode.

### Tailwind setup

The classes use Takeoff's names for colours and spaces, such as `gap-m-base`.
Add the theme that defines them to your global stylesheet, next to the token
CSS:

```css
@import 'tailwindcss';
@import '@takeoff-design/tokens/css/default/theme.css';
@import '@takeoff-design/tokens/tailwind/theme';
```

Where a Takeoff component and a Tailwind class set the same property, the
component wins. If you need the class to win, add an exclamation mark: `p-xl!`.

## Changing a block

Before you change what a block shows, read
[Aviation screens](./guides/aviation.md) and
[Writing interface text](./guides/copy.md).

- Use a component's props first, then `className` for layout.
- Keep using tokens instead of fixed colours. See
  [Theming](/docs/foundations/theming).
- Do not select classes that start with `tk-`. They belong to the components and
  can change in any release.
