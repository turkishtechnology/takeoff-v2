# Visual regression

Screenshot tests catch what the other layers cannot: a colour token that moved,
a spacing change, a dark-mode or RTL regression, a recipe that stopped applying.
They live next to the [browser tests](./browser-testing.md) and run in the same
way (vitest browser mode + Playwright Chromium), but load the real token CSS.

| Layer  | Command                                                   | Files                          |
| ------ | --------------------------------------------------------- | ------------------------------ |
| Run    | `pnpm --filter @takeoff-ui/react-spar test:visual`        | `src/visual/*.visual.test.tsx` |
| Update | `pnpm --filter @takeoff-ui/react-spar test:visual:update` | `src/visual/__baselines__/`    |

## What is covered

Each story renders one component (or family) with its variants side by side, in
three modes: `light`, `dark` and `rtl` (light, `dir="rtl"`). The frame is
screenshotted and compared with
`src/visual/__baselines__/<story>-<mode>-chromium-linux.png`.

Not covered on purpose: overlays (Dialog, Popover, Select, …) and hover/focus
states. They are positioned and timed in the real browser; the browser tests own
their behaviour. Add them when a visual bug there is worth a baseline.

## Why it does not flake

- Fonts: the tokens name the families `TK Text` / `TK Display`, but their
  `@font-face` rules use other names, so the shipped files do not apply.
  `setup.ts` registers the shipped woff2 files under the names the tokens use,
  so no baseline depends on fonts installed on the machine.
- Motion: animations and transitions are switched off, and Playwright also waits
  for a stable frame.
- Rendering: fixed viewport, `--font-render-hinting=none`, no LCD text, no GPU.
- Platform: baselines are Linux-only (the file name carries `-linux`), made by
  CI. A macOS run reports missing baselines instead of comparing against Linux
  images.
- Tolerance: at most 12 differing pixels (anti-aliasing noise). A ratio would
  hide a changed word in a large frame, so the budget is a count.

## Adding a story

Add an entry to `STORIES` in `src/visual/components.visual.test.tsx` (or a new
`*.visual.test.tsx` for a big component), with every variant that has its own
colours or geometry in one frame. Keep frames small: the PNGs live in git.

## Changing something visual on purpose

1. Push the branch; the `Visual regression` job fails and uploads `visual-diffs`
   (expected, actual and diff images).
2. Run the `Update visual baselines` workflow on the branch (Actions → Run
   workflow). It rewrites the baselines on the CI image, commits them and starts
   CI again.
3. Review the changed PNGs in the PR diff. They are the visual review.

Never commit baselines made on your own machine: they will not match CI.

## Running locally

```sh
pnpm turbo build --filter=@turkish-technology/spar --filter=@takeoff-design/tokens
pnpm --filter @takeoff-ui/react-spar exec playwright install chromium   # once
pnpm --filter @takeoff-ui/react-spar test:visual
```

On macOS or Windows every test reports a missing baseline; use it to check that
a story renders, then let CI make the real baselines.
