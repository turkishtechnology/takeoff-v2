# Browser testing

react-spar has two test layers.

| Layer        | Command                                             | Runs in               | Use it for                                                                  |
| ------------ | --------------------------------------------------- | --------------------- | --------------------------------------------------------------------------- |
| Unit         | `pnpm --filter @takeoff-ui/react-spar test`         | jsdom                 | Props, slots, ARIA attributes, callbacks, theming. Owns the coverage floor. |
| Real browser | `pnpm --filter @takeoff-ui/react-spar test:browser` | Chromium (Playwright) | What a simulated DOM cannot prove (below).                                  |

Write a browser test when the behaviour depends on a real layout engine or real
input: focus management and focus traps, overlay positioning and viewport
collision, scroll, keyboard navigation across rendered items, pointer geometry
(for example dragging a Slider thumb). Everything else stays a jsdom test.

## Adding one

1. Create `<Component>.browser.test.tsx` next to the component. The suffix is
   what selects it: `vitest.config.ts` skips it, `vitest.browser.config.ts` runs
   only it.
2. Render with `vitest-browser-react` inside `TakeoffSparProvider`, and drive it
   with `page` and `userEvent` from `vitest/browser`:

   ```tsx
   import { page, userEvent } from 'vitest/browser';
   import { render } from 'vitest-browser-react';
   import { TakeoffSparProvider } from '../../provider';

   await render(<TakeoffSparProvider>…</TakeoffSparProvider>);
   await page.getByRole('button', { name: 'Open' }).click();
   await expect.element(page.getByRole('dialog')).toBeVisible();
   ```

3. Prefer `expect.element(...)` and `expect.poll(...)` over fixed waits; they
   retry until the assertion holds, which keeps the tests fast and non-flaky.
4. Keep each file to a few high-value cases. Do not re-test what the jsdom suite
   already proves.

No stylesheet is loaded, so assert state through `data-state` and ARIA rather
than CSS visibility (react-spar keeps some overlays mounted while closed).
Positioning is inline style, so it works unstyled.

## Running locally

```sh
pnpm turbo build --filter=@turkish-technology/spar   # react-spar reads spar's dist
pnpm --filter @takeoff-ui/react-spar exec playwright install chromium   # once
pnpm --filter @takeoff-ui/react-spar test:browser
```

If your Playwright browser cache does not match the installed Playwright
version, point `PW_CHROMIUM_PATH` at any Chromium binary.

Screenshot comparison of rendered components (light, dark, RTL) is a separate
layer: see [visual-regression.md](./visual-regression.md).

CI runs this as the `Browser tests` job, part of the required `ci` check. A
failure uploads screenshots as the `browser-test-screenshots` artifact.
