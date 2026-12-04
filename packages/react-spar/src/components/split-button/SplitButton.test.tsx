import { act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { axe } from 'vitest-axe';
import { describe, expect, it, vi } from 'vitest';

import { TakeoffSparProvider } from '../../provider';
import { render, screen } from '../../test-utils';
import { Dropdown } from '../dropdown';

import { SplitButton, type SplitButtonProps } from './index';

// Floating UI settles the panel position in a promise chain after mount.
const flushPositioning = () =>
  act(async () => {
    await new Promise<void>(resolve => setTimeout(resolve, 0));
  });

const action = () => screen.getByRole('button', { name: 'Save' });
const trigger = () => screen.getByRole('button', { name: 'More options' });

const SaveButton = ({
  onAction,
  onSelect,
  actionDisabled,
  triggerDisabled,
  ...props
}: Omit<SplitButtonProps, 'children'> & { onAction?: () => void; onSelect?: () => void; actionDisabled?: boolean; triggerDisabled?: boolean }) => (
  <SplitButton aria-label="Save options" {...props}>
    <SplitButton.Action onClick={onAction} disabled={actionDisabled}>
      Save
    </SplitButton.Action>
    <SplitButton.Trigger disabled={triggerDisabled} />
    <SplitButton.Content>
      <SplitButton.Group>
        <SplitButton.Label>Save as</SplitButton.Label>
        <SplitButton.Item onSelect={onSelect}>Save as draft</SplitButton.Item>
        <SplitButton.Item disabled>Save as template</SplitButton.Item>
      </SplitButton.Group>
      <SplitButton.Separator />
      <SplitButton.Viewport>
        <SplitButton.Item>Save and close</SplitButton.Item>
      </SplitButton.Viewport>
    </SplitButton.Content>
  </SplitButton>
);

describe('SplitButton (compound)', () => {
  describe('rendering and anatomy', () => {
    it('renders a named group with the action and the menu toggle', () => {
      render(<SaveButton />);
      const group = screen.getByRole('group', { name: 'Save options' });
      expect(group).toHaveClass('tk-split-button');
      expect(group).toHaveAttribute('data-slot', 'root');

      expect(action()).toHaveClass('tk-button', 'tk-split-button-action');
      expect(trigger()).toHaveClass('tk-button', 'tk-split-button-trigger');
      expect(trigger()).toHaveAttribute('aria-haspopup', 'menu');
      expect(trigger()).toHaveAttribute('aria-expanded', 'false');
      expect(trigger()).toHaveAttribute('data-state', 'closed');
      expect(trigger()).toHaveAttribute('data-icon-only', '');
      expect(trigger().querySelector('.tk-button-content svg')).not.toBeNull();
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it('emits the default visual hooks on the root and both halves', () => {
      render(<SaveButton />);
      const group = screen.getByRole('group');
      expect(group).toHaveAttribute('data-variant', 'primary');
      expect(group).toHaveAttribute('data-appearance', 'filled');
      expect(group).toHaveAttribute('data-size', 'base');
      expect(group).toHaveAttribute('data-type', 'basic');
      expect(group).not.toHaveAttribute('data-disabled');

      for (const half of [action(), trigger()]) {
        expect(half).toHaveAttribute('data-variant', 'primary');
        expect(half).toHaveAttribute('data-type', 'filled');
        expect(half).toHaveAttribute('data-size', 'base');
      }
    });

    it('cascades variant, appearance, size and type', () => {
      render(<SaveButton variant="neutral" appearance="outlined" size="small" type="relaxed" />);
      const group = screen.getByRole('group');
      expect(group).toHaveAttribute('data-variant', 'neutral');
      expect(group).toHaveAttribute('data-appearance', 'outlined');
      expect(group).toHaveAttribute('data-size', 'small');
      expect(group).toHaveAttribute('data-type', 'relaxed');
      for (const half of [action(), trigger()]) {
        expect(half).toHaveAttribute('data-variant', 'neutral');
        expect(half).toHaveAttribute('data-type', 'outlined');
        expect(half).toHaveAttribute('data-size', 'small');
      }
    });

    it('opens the panel with Dropdown item anatomy, aligned to the end', async () => {
      const user = userEvent.setup();
      render(<SaveButton size="large" />);
      await user.click(trigger());
      await flushPositioning();

      // Spar labels the panel by its toggle.
      const menu = screen.getByRole('menu', { name: 'More options' });
      expect(menu).toHaveClass('tk-split-button-content');
      expect(menu).toHaveAttribute('data-size', 'large');
      expect(menu).toHaveAttribute('data-align', 'end');
      expect(trigger()).toHaveAttribute('aria-expanded', 'true');
      expect(trigger()).toHaveAttribute('aria-controls', menu.id);

      expect(screen.getByRole('menuitem', { name: 'Save as draft' })).toHaveClass('tk-dropdown-item');
      expect(screen.getByText('Save as')).toHaveClass('tk-dropdown-label');
      expect(screen.getByRole('separator')).toHaveClass('tk-dropdown-separator');
      expect(menu.querySelector('.tk-dropdown-viewport')).not.toBeNull();
    });

    it('shares the item parts with Dropdown', () => {
      expect(SplitButton.Item).toBe(Dropdown.Item);
      expect(SplitButton.Group).toBe(Dropdown.Group);
      expect(SplitButton.Label).toBe(Dropdown.Label);
      expect(SplitButton.Separator).toBe(Dropdown.Separator);
      expect(SplitButton.Viewport).toBe(Dropdown.Viewport);
    });

    it('lets Content override the alignment', async () => {
      render(
        <SplitButton defaultOpen>
          <SplitButton.Action>Save</SplitButton.Action>
          <SplitButton.Trigger />
          <SplitButton.Content aria-label="Menu" align="start" side="top">
            <SplitButton.Item>One</SplitButton.Item>
          </SplitButton.Content>
        </SplitButton>,
      );
      await flushPositioning();
      expect(screen.getByRole('menu')).toHaveAttribute('data-align', 'start');
      expect(screen.getByRole('menu')).toHaveAttribute('data-side', 'top');
    });

    it('renders custom trigger glyph and action content', () => {
      render(
        <SplitButton>
          <SplitButton.Action startContent={<svg data-testid="bolt" />} endContent={<svg data-testid="end" />}>
            Save
          </SplitButton.Action>
          <SplitButton.Trigger>
            <svg data-testid="glyph" />
          </SplitButton.Trigger>
        </SplitButton>,
      );
      expect(action()).toContainElement(screen.getByTestId('bolt'));
      expect(action()).toContainElement(screen.getByTestId('end'));
      expect(trigger()).toContainElement(screen.getByTestId('glyph'));
      expect(trigger().querySelectorAll('svg')).toHaveLength(1);
    });

    it('supports a polymorphic root and action', () => {
      render(
        <SplitButton as="section" aria-label="Links">
          <SplitButton.Action as="a" href="/save">
            Save
          </SplitButton.Action>
          <SplitButton.Trigger />
        </SplitButton>,
      );
      expect(screen.getByRole('group').tagName).toBe('SECTION');
      // Spar Button keeps button semantics on a non-native element.
      expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('href', '/save');
      expect(action().tagName).toBe('A');
    });

    it('forwards refs to the rendered elements', () => {
      const rootRef = createRef<HTMLDivElement>();
      const actionRef = createRef<HTMLButtonElement>();
      const triggerRef = createRef<HTMLButtonElement>();
      render(
        <SplitButton ref={rootRef}>
          <SplitButton.Action ref={actionRef}>Save</SplitButton.Action>
          <SplitButton.Trigger ref={triggerRef} />
        </SplitButton>,
      );
      expect(rootRef.current).toBe(screen.getByRole('group'));
      expect(actionRef.current).toBe(action());
      expect(triggerRef.current).toBe(trigger());
    });
  });

  describe('behavior', () => {
    it('fires the action on click without opening the menu', async () => {
      const user = userEvent.setup();
      const onAction = vi.fn();
      const onOpenChange = vi.fn();
      render(<SaveButton onAction={onAction} onOpenChange={onOpenChange} />);
      await user.click(action());
      expect(onAction).toHaveBeenCalledTimes(1);
      expect(onOpenChange).not.toHaveBeenCalled();
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it('opens from the keyboard onto the first item and selects with Enter', async () => {
      const user = userEvent.setup();
      const onSelect = vi.fn();
      const onOpenChange = vi.fn();
      render(<SaveButton onSelect={onSelect} onOpenChange={onOpenChange} />);

      trigger().focus();
      await user.keyboard('{ArrowDown}');
      await flushPositioning();
      expect(onOpenChange).toHaveBeenLastCalledWith(true);
      expect(screen.getByRole('menuitem', { name: 'Save as draft' })).toHaveAttribute('data-highlighted');

      await user.keyboard('{Enter}');
      expect(onSelect).toHaveBeenCalledTimes(1);
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
      expect(trigger()).toHaveFocus();
    });

    it('closes on Escape and returns focus to the toggle', async () => {
      const user = userEvent.setup();
      render(<SaveButton />);
      trigger().focus();
      await user.keyboard('{ArrowDown}');
      await flushPositioning();
      expect(screen.getByRole('menu')).toBeInTheDocument();

      await user.keyboard('{Escape}');
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
      expect(trigger()).toHaveFocus();
    });

    it('tabs from the action to the toggle', async () => {
      const user = userEvent.setup();
      render(<SaveButton />);
      await user.tab();
      expect(action()).toHaveFocus();
      await user.tab();
      expect(trigger()).toHaveFocus();
    });

    it('supports controlled open state', async () => {
      const user = userEvent.setup();
      const Controlled = () => {
        const [open, setOpen] = useState(false);
        return (
          <>
            <span data-testid="state">{String(open)}</span>
            <SaveButton open={open} onOpenChange={setOpen} />
          </>
        );
      };
      render(<Controlled />);
      await user.click(trigger());
      await flushPositioning();
      expect(screen.getByTestId('state')).toHaveTextContent('true');
      expect(screen.getByRole('menu')).toBeInTheDocument();

      await user.click(trigger());
      expect(screen.getByTestId('state')).toHaveTextContent('false');
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it('keeps a controlled menu open when the owner ignores the change', async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(<SaveButton open onOpenChange={onOpenChange} />);
      await flushPositioning();
      await user.click(screen.getByRole('menuitem', { name: 'Save as draft' }));
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(screen.getByRole('menu')).toBeInTheDocument();
    });

    it('starts open with defaultOpen (uncontrolled)', async () => {
      render(<SaveButton defaultOpen />);
      await flushPositioning();
      expect(screen.getByRole('menu')).toBeInTheDocument();
    });

    it('keeps the menu open after a selection when closeOnSelect is false', async () => {
      const user = userEvent.setup();
      const onSelect = vi.fn();
      render(<SaveButton closeOnSelect={false} onSelect={onSelect} />);
      await user.click(trigger());
      await flushPositioning();
      await user.click(screen.getByRole('menuitem', { name: 'Save as draft' }));
      expect(onSelect).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('menu')).toBeInTheDocument();
    });
  });

  describe('disabled and loading', () => {
    it('disables both halves from the root', async () => {
      const user = userEvent.setup();
      const onAction = vi.fn();
      const onOpenChange = vi.fn();
      render(<SaveButton disabled onAction={onAction} onOpenChange={onOpenChange} />);
      expect(screen.getByRole('group')).toHaveAttribute('data-disabled', '');
      expect(action()).toBeDisabled();
      expect(trigger()).toBeDisabled();
      await user.click(action());
      await user.click(trigger());
      expect(onAction).not.toHaveBeenCalled();
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    it('disables only the action', async () => {
      const user = userEvent.setup();
      render(<SaveButton actionDisabled />);
      expect(action()).toBeDisabled();
      expect(trigger()).not.toBeDisabled();
      await user.click(trigger());
      await flushPositioning();
      expect(screen.getByRole('menu')).toBeInTheDocument();
    });

    it('disables only the menu toggle', async () => {
      const user = userEvent.setup();
      const onAction = vi.fn();
      render(<SaveButton triggerDisabled onAction={onAction} />);
      expect(trigger()).toBeDisabled();
      expect(action()).not.toBeDisabled();
      await user.click(action());
      expect(onAction).toHaveBeenCalledTimes(1);
    });

    it('shows a spinner and blocks the action while loading', async () => {
      const user = userEvent.setup();
      const onAction = vi.fn();
      render(
        <SplitButton>
          <SplitButton.Action loading startContent={<svg data-testid="bolt" />} onClick={onAction}>
            Save
          </SplitButton.Action>
          <SplitButton.Trigger />
        </SplitButton>,
      );
      expect(action()).toHaveAttribute('data-loading', '');
      expect(action().querySelector('.tk-button-spinner')).not.toBeNull();
      expect(screen.queryByTestId('bolt')).not.toBeInTheDocument();
      await user.click(action());
      expect(onAction).not.toHaveBeenCalled();
      expect(trigger()).not.toBeDisabled();
    });
  });

  describe('strings', () => {
    it('names the toggle with triggerLabel', () => {
      render(<SaveButton triggerLabel="Diğer seçenekler" />);
      expect(screen.getByRole('button', { name: 'Diğer seçenekler' })).toHaveAttribute('aria-haspopup', 'menu');
    });

    it('falls back to the default label for an empty string', () => {
      render(<SaveButton triggerLabel="" />);
      expect(trigger()).toBeInTheDocument();
    });

    it('lets an explicit aria-label on the trigger win', () => {
      render(
        <SplitButton>
          <SplitButton.Action>Save</SplitButton.Action>
          <SplitButton.Trigger aria-label="Save menu" />
        </SplitButton>,
      );
      expect(screen.getByRole('button', { name: 'Save menu' })).toBeInTheDocument();
    });

    it('takes the label from provider defaults', () => {
      render(
        <TakeoffSparProvider components={{ SplitButton: { defaultProps: { triggerLabel: 'Daha fazla' } } }}>
          <SaveButton />
        </TakeoffSparProvider>,
      );
      expect(screen.getByRole('button', { name: 'Daha fazla' })).toBeInTheDocument();
    });
  });

  describe('customization', () => {
    it('applies provider defaults, classNames and slotProps on every part', async () => {
      render(
        <TakeoffSparProvider
          components={{
            SplitButton: { defaultProps: { size: 'small', type: 'divided' }, classNames: { root: 'theme-group' } },
            SplitButtonAction: { classNames: { root: 'theme-action' }, slotProps: { root: { title: 'Theme action' } } },
            SplitButtonTrigger: { classNames: { root: 'theme-trigger' } },
            SplitButtonContent: { classNames: { root: 'theme-menu' } },
            DropdownItem: { classNames: { root: 'theme-item' } },
          }}
        >
          <SplitButton defaultOpen classNames={{ root: 'instance-group' }} slotProps={{ root: { id: 'save-group' } }}>
            <SplitButton.Action classNames={{ root: 'instance-action' }} slotProps={{ root: { id: 'save' } }}>
              Save
            </SplitButton.Action>
            <SplitButton.Trigger classNames={{ root: 'instance-trigger' }} slotProps={{ root: { title: 'Trigger title' } }} />
            <SplitButton.Content classNames={{ root: 'instance-menu' }} slotProps={{ root: { title: 'Menu title' } }}>
              <SplitButton.Item>One</SplitButton.Item>
            </SplitButton.Content>
          </SplitButton>
        </TakeoffSparProvider>,
      );
      await flushPositioning();

      const group = screen.getByRole('group');
      expect(group).toHaveClass('tk-split-button', 'theme-group', 'instance-group');
      expect(group).toHaveAttribute('id', 'save-group');
      expect(group).toHaveAttribute('data-size', 'small');
      expect(group).toHaveAttribute('data-type', 'divided');

      expect(action()).toHaveClass('tk-split-button-action', 'theme-action', 'instance-action');
      expect(action()).toHaveAttribute('title', 'Theme action');
      expect(action()).toHaveAttribute('id', 'save');
      expect(action()).toHaveAttribute('data-size', 'small');

      expect(trigger()).toHaveClass('tk-split-button-trigger', 'theme-trigger', 'instance-trigger');
      expect(trigger()).toHaveAttribute('title', 'Trigger title');

      const menu = screen.getByRole('menu');
      expect(menu).toHaveClass('tk-split-button-content', 'theme-menu', 'instance-menu');
      expect(menu).toHaveAttribute('title', 'Menu title');
      expect(menu).toHaveAttribute('data-size', 'small');
      expect(screen.getByRole('menuitem', { name: 'One' })).toHaveClass('theme-item');
    });

    it('keeps the visual hooks above consumer slotProps', () => {
      render(
        <SplitButton variant="secondary" slotProps={{ root: { 'data-variant': 'neutral' } as Record<string, string> }}>
          <SplitButton.Action>Save</SplitButton.Action>
        </SplitButton>,
      );
      expect(screen.getByRole('group')).toHaveAttribute('data-variant', 'secondary');
    });

    it.each([
      ['Action', () => <SplitButton.Action>Save</SplitButton.Action>, /SplitButton\.Action/],
      ['Trigger', () => <SplitButton.Trigger />, /SplitButton\.Trigger/],
      ['Content', () => <SplitButton.Content />, /SplitButton\.Content/],
    ])('throws when %s is used outside the root', (_name, renderPart, message) => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      expect(() => render(renderPart())).toThrow(message);
      vi.restoreAllMocks();
    });
  });

  describe('accessibility', () => {
    it('has no a11y violations closed', async () => {
      const { container } = render(<SaveButton />);
      expect(await axe(container)).toHaveNoViolations();
    });

    it('has no a11y violations open', async () => {
      const user = userEvent.setup();
      render(<SaveButton />);
      await user.click(trigger());
      await flushPositioning();
      expect(await axe(screen.getByRole('menu'))).toHaveNoViolations();
    });
  });
});
