import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { describe, expect, it } from 'vitest';

import { TakeoffSparProvider } from '../../provider';

import { Slider } from './index';

const renderSlider = () =>
  render(
    <TakeoffSparProvider>
      <div style={{ width: 400, padding: 20 }}>
        <Slider defaultValue={0} min={0} max={100} aria-label="Volume" />
      </div>
    </TakeoffSparProvider>,
  );

describe('Slider (real browser)', () => {
  it('maps a real pointer drag along the rail onto the value', async () => {
    await renderSlider();
    const thumb = page.getByRole('slider');
    const track = document.querySelector('.tk-slider-track') as HTMLElement;
    const rect = track.getBoundingClientRect();
    expect(rect.width).toBeGreaterThan(100);

    await userEvent.click(track, { position: { x: rect.width / 2, y: rect.height / 2 } });
    await expect.poll(() => Number(thumb.element().getAttribute('aria-valuenow'))).toBeGreaterThan(40);
    await expect.poll(() => Number(thumb.element().getAttribute('aria-valuenow'))).toBeLessThan(60);
  });

  it('steps with the keyboard once the thumb has focus', async () => {
    await renderSlider();
    const thumb = page.getByRole('slider');
    await userEvent.tab();
    await expect.element(thumb).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    await expect.element(thumb).toHaveAttribute('aria-valuenow', '2');
    await userEvent.keyboard('{End}');
    await expect.element(thumb).toHaveAttribute('aria-valuenow', '100');
  });
});
