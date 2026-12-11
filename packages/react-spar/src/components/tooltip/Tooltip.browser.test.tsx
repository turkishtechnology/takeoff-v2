import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { describe, expect, it } from 'vitest';

import { TakeoffSparProvider } from '../../provider';

import { Tooltip } from './index';

describe('Tooltip (real browser)', () => {
  it('shows on keyboard focus, sits beside its trigger, and hides on Escape', async () => {
    await render(
      <TakeoffSparProvider>
        <div style={{ padding: 200 }}>
          <Tooltip>
            <Tooltip.Trigger>Save</Tooltip.Trigger>
            <Tooltip.Content>
              <Tooltip.Description>Saves the draft</Tooltip.Description>
            </Tooltip.Content>
          </Tooltip>
        </div>
      </TakeoffSparProvider>,
    );

    await userEvent.tab();
    const tip = page.getByRole('tooltip');
    await expect.element(tip).toBeVisible();

    const t = page.getByRole('button', { name: 'Save' }).element().getBoundingClientRect();
    const m = tip.element().getBoundingClientRect();
    expect(m.top >= t.bottom - 1 || m.bottom <= t.top + 1 || m.left >= t.right - 1 || m.right <= t.left + 1).toBe(true);

    await userEvent.keyboard('{Escape}');
    await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
  });
});
