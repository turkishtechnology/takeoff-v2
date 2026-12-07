---
slug: /
title: Getting Started
---

# Takeoff Spar Docs

This site documents public usage of `@takeoff-ui/react-spar`.

Current React policy: `@takeoff-ui/react-spar` targets React 19.x only in the
current phase because the locked `@turkish-technology/spar` dependency requires
React 19 peers.

## Install

`@takeoff-ui/react-spar` ships JS and types only. The component CSS lives in
`@takeoff-design/tokens`, which is a **peer dependency** — install both packages
side by side.

```bash
pnpm add @takeoff-ui/react-spar @takeoff-design/tokens
```

## Which package is for you

This site covers the styled Takeoff components. The headless primitives have
their own docs under [/headless](https://v2.takeoffui.com/headless).

| You want…                                              | Use                        | Docs                                               |
| ------------------------------------------------------ | -------------------------- | -------------------------------------------------- |
| Ready-made, themed Takeoff components in React         | `@takeoff-ui/react-spar`   | this site                                          |
| The Takeoff design tokens and component CSS            | `@takeoff-design/tokens`   | [Theming](/docs/foundations/theming)               |
| Unstyled, accessible primitives to build your own look | `@turkish-technology/spar` | [Headless docs](https://v2.takeoffui.com/headless) |

`@takeoff-ui/react-spar` is built on `@turkish-technology/spar`; you do not need
to install Spar separately to use the Takeoff components.

## Start Here

- [Installation](/docs/installation) — add `@takeoff-ui/react-spar` to your
  project and import the token stylesheet
- [Theming & tokens](/docs/foundations/theming) — configure color mode, branded
  themes, and shared component defaults
- [Composition & styling](/docs/foundations/composition-styling) — understand
  compound anatomy, slots, classes, and stable `data-*` hooks
