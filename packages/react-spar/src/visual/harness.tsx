import type { ReactNode } from 'react';
import { expect } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';

import { TakeoffSparProvider, type ColorMode, type TextDirection } from '../provider';

export interface VisualMode {
  id: string;
  colorMode: ColorMode;
  dir: TextDirection;
}

/** Light is the reference; dark and RTL catch colour-token and logical-property regressions. */
export const MODES: VisualMode[] = [
  { id: 'light', colorMode: 'light', dir: 'ltr' },
  { id: 'dark', colorMode: 'dark', dir: 'ltr' },
  { id: 'rtl', colorMode: 'light', dir: 'rtl' },
];

/** Renders `story` in the given mode and compares its frame with the baseline `<name>-<mode>`. */
export async function expectStoryScreenshot(name: string, mode: VisualMode, story: ReactNode) {
  await render(
    <TakeoffSparProvider colorMode={mode.colorMode} dir={mode.dir}>
      <div data-testid="frame" style={{ display: 'inline-block', padding: 16, background: 'var(--background-lightest)', color: 'var(--text-darkest)' }}>
        {story}
      </div>
    </TakeoffSparProvider>,
  );
  // Webfonts must be in before the pixels are taken.
  await document.fonts.ready;
  await expect.element(page.getByTestId('frame')).toMatchScreenshot(`${name}-${mode.id}`);
}
