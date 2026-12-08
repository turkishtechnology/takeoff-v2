import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

const here = path.dirname(fileURLToPath(import.meta.url));

// Real-browser tests: the behaviour a simulated DOM cannot prove (focus
// management, overlay positioning, scroll, pointer geometry). Files are named
// `*.browser.test.tsx` and live next to the component. Everything else stays
// in the jsdom suite (vitest.config.ts), which owns the coverage thresholds.
export default defineConfig({
  resolve: {
    alias: [
      { find: 'react', replacement: path.resolve(here, 'node_modules/react') },
      { find: 'react-dom', replacement: path.resolve(here, 'node_modules/react-dom') },
    ],
    dedupe: ['react', 'react-dom'],
  },
  test: {
    include: ['src/**/*.browser.test.{ts,tsx}'],
    globals: true,
    browser: {
      enabled: true,
      headless: true,
      provider: playwright({
        // Local escape hatch for machines whose Playwright browser cache does
        // not match the installed Playwright version. CI leaves it unset.
        launchOptions: process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {},
      }),
      instances: [{ browser: 'chromium' }],
      viewport: { width: 1024, height: 768 },
    },
    // Real timers and real layout: one retry absorbs a rare CI hiccup without
    // hiding a genuinely broken test (it fails twice).
    retry: process.env.CI ? 1 : 0,
  },
});
