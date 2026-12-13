import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const here = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      { find: 'react', replacement: path.resolve(here, 'node_modules/react') },
      { find: 'react-dom', replacement: path.resolve(here, 'node_modules/react-dom') },
    ],
    dedupe: ['react', 'react-dom'],
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test-setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    // Real-browser tests run through vitest.browser.config.ts (`pnpm test:browser`).
    exclude: ['**/node_modules/**', 'src/**/*.browser.test.{ts,tsx}', 'src/**/*.visual.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/**/*.test-helpers.{ts,tsx}', 'src/test-setup.ts', 'src/test-utils.tsx', 'src/**/types.ts'],
      reporter: ['text-summary', 'html'],
      // A floor, not a target: a component that lands without tests still fails
      // CI, but nobody has to write tests just to move the last percent. What a
      // simulated DOM cannot prove (focus, positioning, scroll, pointer
      // geometry) is covered by the real-browser tests instead
      // (`pnpm test:browser`, see docs/browser-testing.md).
      thresholds: { statements: 90, branches: 90, functions: 90, lines: 90 },
    },
  },
});
