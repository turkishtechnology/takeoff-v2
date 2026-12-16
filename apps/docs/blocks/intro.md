---
title: Takeoff Blocks
description:
  Copy-paste sections of aviation screens, composed from Takeoff React
  components.
sidebar_label: Overview
slug: /
---

# Takeoff Blocks

A block is a ready section of a screen, such as a flight header, composed from
`@takeoff-ui/react-spar` components. You copy its code into your app and own it:
change the markup, remove parts, connect your data.

## Blocks and components

|                   | Component                | Block                      |
| ----------------- | ------------------------ | -------------------------- |
| How you get it    | Installed from npm       | Copied into your code      |
| How you change it | Props and slots          | Edit the code              |
| Updates           | With the package version | You compare and copy again |

The components inside a block still come from the package, so they keep getting
fixes when you update it.

## Available blocks

| Block                                                             | Use it for                                                                       |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| [Flight List Sidebar](./flight-ops/flight-list-sidebar.mdx)       | Picking a flight from a searchable list while its details stay open.             |
| [Flight Progress Header](./flight-ops/flight-progress-header.mdx) | The top of a page about one flight: where it is, and whether it is late.         |
| [Turnaround Panel](./ground-ops/turnaround-panel.mdx)             | One aircraft at the gate: whether it leaves on time, and which task holds it up. |

To add a block to your app, follow [Using a block](./usage.md).
