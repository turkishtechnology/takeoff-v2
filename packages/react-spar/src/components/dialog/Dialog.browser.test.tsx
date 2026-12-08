import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { describe, expect, it } from 'vitest';

import { TakeoffSparProvider } from '../../provider';

import { Dialog } from './index';

const renderDialog = () =>
  render(
    <TakeoffSparProvider>
      <button type="button">Before</button>
      <Dialog>
        <Dialog.Trigger>Open dialog</Dialog.Trigger>
        <Dialog.Panel>
          <Dialog.Title>Edit profile</Dialog.Title>
          <Dialog.Body>
            <input aria-label="Name" />
            <input aria-label="Email" />
          </Dialog.Body>
          <Dialog.Close>Done</Dialog.Close>
        </Dialog.Panel>
      </Dialog>
      <button type="button">After</button>
    </TakeoffSparProvider>,
  );

// react-spar keeps the panel mounted while closed (`forceMount`), and these
// tests load no stylesheet, so "closed" is asserted through `data-state`.
describe('Dialog (real browser)', () => {
  it('moves focus into the panel, traps Tab, and returns focus to the trigger on Escape', async () => {
    await renderDialog();
    const trigger = page.getByRole('button', { name: 'Open dialog' });

    await trigger.click();
    const dialog = page.getByRole('dialog');
    await expect.element(dialog).toBeVisible();
    // Focus lands inside the panel, not on the page behind it.
    await expect.poll(() => document.querySelector('[role="dialog"]')?.contains(document.activeElement)).toBe(true);

    // Tabbing more times than there are controls must never escape the panel.
    for (let i = 0; i < 6; i += 1) {
      await userEvent.keyboard('{Tab}');
      expect(document.querySelector('[role="dialog"]')?.contains(document.activeElement)).toBe(true);
    }
    for (let i = 0; i < 6; i += 1) {
      await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
      expect(document.querySelector('[role="dialog"]')?.contains(document.activeElement)).toBe(true);
    }

    await userEvent.keyboard('{Escape}');
    await expect.element(page.getByRole('dialog', { includeHidden: true })).toHaveAttribute('data-state', 'closed');
    await expect.poll(() => document.activeElement).toBe(trigger.element());
  });
});
