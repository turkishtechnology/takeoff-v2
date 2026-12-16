---
name: takeoff-block
description:
  Builds a Takeoff block, a ready section of an aviation screen such as a flight
  header, flight list or crew panel, as open JSX composed from
  @takeoff-ui/react-spar components with a CSS Module. Use when asked to make,
  adapt, restyle or review a block, to turn a Figma section or a Takeoff Design
  Kit HTML export into a block, or to add a block to the Takeoff Blocks docs.
  Not for a single library component or a whole page.
---

# Takeoff block

A block is a section of a screen that people **copy into their app and own**. It
is an example to edit, not a component to configure.

|                 | Component       | Block                              |
| --------------- | --------------- | ---------------------------------- |
| Delivered as    | npm package     | Source files to copy               |
| Changed through | Props and slots | Editing the code                   |
| Data            | Props           | Sample data at the top of the file |

So a block exports a function without props. If you feel the need for a prop
such as `variant` or `showFooter`, write the markup for one case and let people
edit it.

## Before you start

Find out these points from the request, the design or the screen around the
block. Assume a sensible answer for what is missing and state it in your report;
ask only if the answer changes what the block is.

- Who uses it, on which device, and **the one decision it supports**. "A
  dispatcher on a desktop: is this flight on plan?"
- The data it shows, with units and time zone.
- The states the design covers. You add the missing ones.

Then read, in this order:

1. The existing blocks, as the pattern to follow. In this repository:
   `apps/docs/src/blocks/flight-ops/`. Elsewhere:
   https://v2.takeoffui.com/blocks/flight-ops/flight-progress-header.md and
   https://v2.takeoffui.com/blocks/flight-ops/flight-list-sidebar.md
2. "Key props" and "Accessibility" in the skill of every component you plan to
   use, or its docs page: `.agents/skills/takeoff-<name>/SKILL.md` or
   `https://v2.takeoffui.com/docs/components/<name>.md`. Never guess a prop.
3. For operational screens, the rules for colours, delays, times and codes:
   `apps/docs/blocks/guides/aviation.md` or
   https://v2.takeoffui.com/blocks/guides/aviation.md
4. For labels, alerts and errors: `apps/docs/blocks/guides/copy.md` or
   https://v2.takeoffui.com/blocks/guides/copy.md

From **Figma**, take the structure and the tokens, not the generated code. Where
a value is not bound to a token, use the closest one and list it in the report.

From a **kit HTML export** (`takeoff-block@0.1`), take the content and the
decisions. Drop its props API, `slotProps` pass-through, inline `<style>`, size
measuring code and runtime. Expect to end with far less code: check first
whether a component now does what the export built by hand.

## Files

```text
flight-progress-header/
  FlightProgressHeader.tsx          the block with its usual data
  FlightProgressHeader.module.css   layout, shared by every file
  FlightProgressHeaderLoading.tsx   one file per state
  FlightProgressHeaderEmpty.tsx
  FlightProgressHeaderError.tsx
  FlightPath.tsx                    only if a part has real logic
```

- **Split out a local component** only for real logic or drawing, or for markup
  repeated in a list. A small one, such as a badge that picks its colour, stays
  in the main file. Keep the rest in one readable tree.
- **Loading, empty and error are separate files**, not a `status` prop. Loading
  mirrors the layout of the block with `Skeleton`. Empty says what is missing
  and what comes next. Error says what failed and offers a way to try again.
- **Values in the data stay in the main file.** On time and late are the same
  markup with different data, so include the branches real data needs even if
  the sample does not reach them.
- **Live data** shows the time of its last update in the block. Out of date and
  offline are a notice inside the block, not more files; say on the page or in
  the report how to add it.
- **Imports**: `react`, `@takeoff-ui/react-spar` and `@takeoff-icons/react/*`
  only. No other UI, icon, chart or styling library.

## Choose how to build each part

Stop at the first step that works:

1. A Takeoff component with its props.
2. `className` on that component, for size and placement only.
3. A plain element with a class, for layout between components or for larger
   text inside a component's slot, such as the key value in an `Alert.Title`.
4. A local element or inline SVG, when Takeoff has nothing for it. Add the role,
   name and keyboard support it needs.

When step 4 repeats in a second block, or needs its own keyboard behaviour,
report it as a candidate for the library instead of growing it in the block.

Parts that are often built by hand although Takeoff has them:

| Need                                   | Use                 |
| -------------------------------------- | ------------------- |
| Label and value pairs                  | `Description`       |
| Icon in a coloured box                 | `Sign`              |
| Selectable list with search and groups | `Listbox`           |
| Switch between a few views             | `ToggleButtonGroup` |
| Several values on one bar              | `MeterGroup`        |
| Events in order                        | `Timeline`          |
| Comparison of many rows and columns    | `Table`             |

`Table` does not rearrange itself: on a narrow screen it scrolls sideways. Keep
it to columns that fit 358px, move a status under the name, and measure it. If
it does not fit, show a list at that width.

## CSS

- Use tokens for every colour, space, radius and text size. A `1px` line, SVG
  coordinates and `rem` layout limits are fine. No hex, `rgb()` or `hsl()`.
- A wrong token name fails silently. List the names that do not exist; the
  output must be empty:

  ```bash
  # in the takeoff-v2 repository: THEME=packages/tokens/dist/css/default/theme.css
  THEME=node_modules/@takeoff-design/tokens/dist/css/default/theme.css
  comm -23 <(grep -ohE 'var\(--[a-z0-9-]+' <block>/*.css | cut -c5- | sort -u) \
    <(grep -ohE '^ *--[a-z0-9-]+:' "$THEME" | tr -d ' :' | sort -u)
  ```

- Do not select `tk-*` classes; they belong to the components.
- Let content wrap first. If the layout still has to change, respond to the
  space the block gets: `container-type: inline-size` with `@container`, not
  `@media`.
- `size="small"` is for dense desktop screens. On a tablet or phone use the base
  size or larger for badges and controls.
- Use logical properties (`margin-inline-start`, `inset-inline`). Drawings with
  a direction need an explicit `[dir='rtl']` rule.
- Put `dir="ltr"` on a range of times, such as `08:12–08:22`. In right-to-left
  text its ends are swapped otherwise. Where a range may wrap before a word, add
  `<wbr />` after the dash.
- Write `className={styles.name}` and nothing else with `styles`: no template
  strings, no `styles['name']`, no `classNames`, `slotProps` or table column
  `className`. The plain CSS and Tailwind versions are derived from it. Style an
  element inside the slot instead. For a variation, set a `data-*` attribute and
  select that.
- Use only these selectors: `.name`, `.name[data-x='y']` and
  `[dir='rtl'] .name`, also inside `@container (max-width: …)`.
- In an app that uses Tailwind, write Tailwind v4 classes instead of the CSS
  Module. Set up the token theme first, as
  https://v2.takeoffui.com/blocks/usage.md describes.

## Data

- Put made-up sample data in a constant at the top, with a comment that says so.
  Use `ZZ204` for flights and `XX-ABC` for registrations. Never copy a real
  flight, person or operational record from a design or an export.
- Make the sample consistent: the times, the delay and the durations add up.
- Use fixed values. `new Date()` or `Math.random()` while rendering breaks
  server rendering.
- Show one case that needs attention, so the status colours have a meaning.

## Check the result

Run it, do not only read it. Where you have no browser, report the points you
could not check as not checked:

- [ ] The answer to the key decision is the first thing you see.
- [ ] Status is always text, an icon or a shape as well as colour.
- [ ] Light and dark are both readable.
- [ ] In right-to-left layout nothing points or flows the wrong way.
- [ ] At 358px, 640px and full width nothing is cut off or scrolls sideways.
- [ ] Every control works with the keyboard and has a name. No control sits
      inside another control, a list option or a link.
- [ ] Counts read correctly for 0, 1 and many.
- [ ] Types pass, and the browser console has no errors.

Look at it once as its user would, fix at most the five worst findings, and
stop. List the rest.

## Report

Keep it short: the files, the assumptions you made, what you could not check,
and library candidates. If there was a design or an export, also the values
replaced with a token, the states it did not have, and what you left out and
why.

## Adding it to the Takeoff Blocks docs

In the `takeoff-v2` repository, follow `references/docs-site.md`.
