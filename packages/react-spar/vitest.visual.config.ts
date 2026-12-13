import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

const here = path.dirname(fileURLToPath(import.meta.url));

// Screenshot (visual regression) tests: every `src/visual/*.visual.test.tsx`
// renders real components with the real token CSS and compares the pixels with
// the committed baselines in `src/visual/__baselines__`. See
// docs/visual-regression.md. Baselines are platform specific (the file name
// carries `-linux`), so they are generated and checked on Linux only: CI, or
// the `Update visual baselines` workflow. Never commit macOS/Windows output.
export default defineConfig({
  resolve: {
    alias: [
      { find: 'react', replacement: path.resolve(here, 'node_modules/react') },
      { find: 'react-dom', replacement: path.resolve(here, 'node_modules/react-dom') },
    ],
    dedupe: ['react', 'react-dom'],
  },
  // Scan every visual test up front: otherwise Vite discovers dependencies
  // (icons, …) mid-run, re-optimises and reloads the page under the tests.
  optimizeDeps: { entries: ['src/visual/**/*.visual.test.tsx', 'src/visual/setup.ts'] },
  test: {
    include: ['src/visual/**/*.visual.test.{ts,tsx}'],
    setupFiles: ['./src/visual/setup.ts'],
    globals: true,
    browser: {
      enabled: true,
      headless: true,
      provider: playwright({
        launchOptions: {
          ...(process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {}),
          // Same glyph rasterisation on every machine: no subpixel positioning
          // or hinting differences between GPU/software paths.
          args: ['--font-render-hinting=none', '--disable-lcd-text', '--disable-gpu', '--force-color-profile=srgb'],
        },
      }),
      instances: [{ browser: 'chromium' }],
      // Fixed viewport and scale factor: a different one is a different image.
      viewport: { width: 900, height: 700 },
      expect: {
        toMatchScreenshot: {
          resolveScreenshotPath: ({ arg, browserName, platform, testFileDirectory, ext }) =>
            path.resolve(here, testFileDirectory, '__baselines__', `${arg}-${browserName}-${platform}${ext}`),
          // Tolerance for anti-aliasing noise only: a few stray pixels, never a
          // ratio (a ratio of a large frame would hide a changed word).
          comparatorName: 'pixelmatch',
          comparatorOptions: { threshold: 0.1, allowedMismatchedPixels: 12 },
        },
      },
    },
    retry: process.env.CI ? 1 : 0,
  },
});
