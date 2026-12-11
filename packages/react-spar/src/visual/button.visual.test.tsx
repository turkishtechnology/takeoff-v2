import { describe, it } from 'vitest';

import { Button } from '../components/button';

import { MODES, expectStoryScreenshot } from './harness';

const VARIANTS = ['primary', 'secondary', 'neutral', 'info', 'success', 'danger', 'warning'] as const;
const APPEARANCES = ['filled', 'filledLight', 'outlined', 'text'] as const;

describe('Button (visual)', () => {
  describe.each(MODES)('$id', mode => {
    it('variants × appearances', async () => {
      await expectStoryScreenshot(
        'button-matrix',
        mode,
        <div style={{ display: 'grid', gap: 8 }}>
          {APPEARANCES.map(appearance => (
            <div key={appearance} style={{ display: 'flex', gap: 8 }}>
              {VARIANTS.map(variant => (
                <Button key={variant} variant={variant} appearance={appearance}>
                  {variant}
                </Button>
              ))}
            </div>
          ))}
        </div>,
      );
    });
  });
});
