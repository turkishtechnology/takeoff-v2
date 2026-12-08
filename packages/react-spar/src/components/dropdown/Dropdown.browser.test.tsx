import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { describe, expect, it } from 'vitest';

import { TakeoffSparProvider } from '../../provider';

import { Dropdown } from './index';

const renderMenu = () =>
  render(
    <TakeoffSparProvider>
      <div style={{ padding: 200 }}>
        <Dropdown>
          <Dropdown.Trigger>Actions</Dropdown.Trigger>
          <Dropdown.Content>
            <Dropdown.Item>Edit</Dropdown.Item>
            <Dropdown.Item disabled>Refund</Dropdown.Item>
            <Dropdown.Item>Duplicate</Dropdown.Item>
            <Dropdown.Item>Delete</Dropdown.Item>
          </Dropdown.Content>
        </Dropdown>
      </div>
    </TakeoffSparProvider>,
  );

describe('Dropdown (real browser)', () => {
  it('opens next to its trigger and stays inside the viewport', async () => {
    await renderMenu();
    const trigger = page.getByRole('button', { name: 'Actions' });
    await trigger.click();

    const menu = page.getByRole('menu');
    await expect.element(menu).toBeVisible();

    const t = trigger.element().getBoundingClientRect();
    const m = menu.element().getBoundingClientRect();
    expect(m.width).toBeGreaterThan(0);
    // Positioned by Floating UI against real layout: below or above the
    // trigger, never overlapping it, and fully inside the viewport.
    expect(m.top >= t.bottom - 1 || m.bottom <= t.top + 1).toBe(true);
    expect(m.left).toBeGreaterThanOrEqual(0);
    expect(m.right).toBeLessThanOrEqual(window.innerWidth);
    expect(m.bottom).toBeLessThanOrEqual(window.innerHeight);
  });

  it('moves focus with the arrow keys, skips disabled items and closes on Escape', async () => {
    await renderMenu();
    const trigger = page.getByRole('button', { name: 'Actions' });
    await trigger.click();
    await expect.element(page.getByRole('menu')).toBeVisible();

    await userEvent.keyboard('{ArrowDown}');
    await expect.element(page.getByRole('menuitem', { name: 'Edit' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    // "Refund" is disabled, so the next stop is "Duplicate".
    await expect.element(page.getByRole('menuitem', { name: 'Duplicate' })).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect.element(page.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
  });
});
