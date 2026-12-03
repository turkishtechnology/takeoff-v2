import { act, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { axe } from 'vitest-axe';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { TakeoffSparProvider } from '../../provider';
import { render, screen } from '../../test-utils';
import { Dropdown } from '../dropdown';

import { ContextMenu, type ContextMenuProps } from './index';

// Floating UI settles the panel position in a promise chain after mount.
const flushPositioning = () =>
  act(async () => {
    await new Promise<void>(resolve => setTimeout(resolve, 0));
  });

const area = () => screen.getByTestId('area');

const FileMenu = ({ onSelect, ...props }: Omit<ContextMenuProps, 'children'> & { onSelect?: () => void }) => (
  <ContextMenu {...props}>
    <ContextMenu.Trigger data-testid="area">
      report.pdf <button type="button">Rename</button>
    </ContextMenu.Trigger>
    <ContextMenu.Content aria-label="File actions">
      <ContextMenu.Group>
        <ContextMenu.Label>File</ContextMenu.Label>
        <ContextMenu.Item onSelect={onSelect}>Open</ContextMenu.Item>
        <ContextMenu.Item disabled>Share</ContextMenu.Item>
      </ContextMenu.Group>
      <ContextMenu.Separator />
      <ContextMenu.Viewport>
        <ContextMenu.Item>Delete</ContextMenu.Item>
      </ContextMenu.Viewport>
    </ContextMenu.Content>
  </ContextMenu>
);

describe('ContextMenu (compound)', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  describe('rendering and anatomy', () => {
    it('renders only the area while closed (the root renders no DOM)', () => {
      const { container } = render(<FileMenu />);
      expect(container.firstElementChild).toBe(area());
      expect(area()).toHaveClass('tk-context-menu-trigger');
      expect(area()).toHaveAttribute('data-slot', 'root');
      expect(area()).toHaveAttribute('data-state', 'closed');
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it('opens on right-click with the panel and Dropdown item anatomy', () => {
      render(<FileMenu />);
      fireEvent.contextMenu(area(), { clientX: 20, clientY: 30 });

      const menu = screen.getByRole('menu', { name: 'File actions' });
      expect(menu).toHaveClass('tk-context-menu-content');
      expect(menu).toHaveAttribute('data-slot', 'root');
      expect(menu).toHaveAttribute('data-size', 'base');
      expect(menu).toHaveAttribute('data-side', 'right');
      expect(menu).toHaveAttribute('data-align', 'start');
      expect(menu).toHaveFocus();
      expect(area()).toHaveAttribute('data-state', 'open');

      expect(screen.getByRole('menuitem', { name: 'Open' })).toHaveClass('tk-dropdown-item');
      expect(screen.getByRole('group')).toHaveClass('tk-dropdown-group');
      expect(screen.getByText('File')).toHaveClass('tk-dropdown-label');
      expect(screen.getByRole('separator')).toHaveClass('tk-dropdown-separator');
      expect(menu.querySelector('.tk-dropdown-viewport')).not.toBeNull();
    });

    it('shares the item parts with Dropdown', () => {
      expect(ContextMenu.Item).toBe(Dropdown.Item);
      expect(ContextMenu.Group).toBe(Dropdown.Group);
      expect(ContextMenu.Label).toBe(Dropdown.Label);
      expect(ContextMenu.Separator).toBe(Dropdown.Separator);
      expect(ContextMenu.Viewport).toBe(Dropdown.Viewport);
      expect(ContextMenu.displayName).toBe('ContextMenu');
      expect(ContextMenu.Trigger.displayName).toBe('ContextMenu.Trigger');
      expect(ContextMenu.Content.displayName).toBe('ContextMenu.Content');
    });

    it('emits the size on the portalled panel', () => {
      render(<FileMenu size="large" defaultOpen />);
      expect(screen.getByRole('menu')).toHaveAttribute('data-size', 'large');
    });

    it('renders the area as another element through `as`', () => {
      render(
        <ContextMenu>
          <ContextMenu.Trigger as="section" data-testid="area">
            Area
          </ContextMenu.Trigger>
        </ContextMenu>,
      );
      expect(area().tagName).toBe('SECTION');
    });

    it('forwards refs', () => {
      const triggerRef = createRef<HTMLDivElement>();
      const contentRef = createRef<HTMLDivElement>();
      render(
        <ContextMenu defaultOpen>
          <ContextMenu.Trigger data-testid="area" ref={triggerRef}>
            Area
          </ContextMenu.Trigger>
          <ContextMenu.Content aria-label="Menu" ref={contentRef}>
            <ContextMenu.Item>Open</ContextMenu.Item>
          </ContextMenu.Content>
        </ContextMenu>,
      );
      expect(triggerRef.current).toBe(area());
      expect(contentRef.current).toBe(screen.getByRole('menu'));
    });

    it('throws when Content is used outside the root', () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      expect(() => render(<ContextMenu.Content aria-label="Menu" />)).toThrow(/ContextMenu\.Content/);
      vi.restoreAllMocks();
    });
  });

  describe('customization', () => {
    it('applies provider defaults, classNames and slotProps', () => {
      render(
        <TakeoffSparProvider
          components={{
            ContextMenu: { defaultProps: { size: 'small' } },
            ContextMenuTrigger: { classNames: { root: 'theme-area' }, slotProps: { root: { title: 'Theme area' } } },
            ContextMenuContent: { classNames: { root: 'theme-menu' } },
            DropdownItem: { classNames: { root: 'theme-item' } },
          }}
        >
          <ContextMenu defaultOpen>
            <ContextMenu.Trigger data-testid="area" classNames={{ root: 'instance-area' }} slotProps={{ root: { id: 'files' } }}>
              Area
            </ContextMenu.Trigger>
            <ContextMenu.Content aria-label="Menu" classNames={{ root: 'instance-menu' }} slotProps={{ root: { title: 'Menu title' } }}>
              <ContextMenu.Item>Open</ContextMenu.Item>
            </ContextMenu.Content>
          </ContextMenu>
        </TakeoffSparProvider>,
      );

      expect(area()).toHaveClass('tk-context-menu-trigger', 'theme-area', 'instance-area');
      expect(area()).toHaveAttribute('title', 'Theme area');
      expect(area()).toHaveAttribute('id', 'files');
      const menu = screen.getByRole('menu');
      expect(menu).toHaveClass('tk-context-menu-content', 'theme-menu', 'instance-menu');
      expect(menu).toHaveAttribute('title', 'Menu title');
      expect(menu).toHaveAttribute('data-size', 'small');
      expect(screen.getByRole('menuitem', { name: 'Open' })).toHaveClass('theme-item');
    });

    it('passes placement props through to Spar', () => {
      render(
        <ContextMenu defaultOpen>
          <ContextMenu.Trigger data-testid="area">Area</ContextMenu.Trigger>
          <ContextMenu.Content aria-label="Menu" side="bottom" align="end" sideOffset={6}>
            <ContextMenu.Item>Open</ContextMenu.Item>
          </ContextMenu.Content>
        </ContextMenu>,
      );
      expect(screen.getByRole('menu')).toHaveAttribute('data-side', 'bottom');
      expect(screen.getByRole('menu')).toHaveAttribute('data-align', 'end');
    });
  });

  describe('behavior', () => {
    it('selects with the keyboard, fires onSelect once and closes, returning focus', async () => {
      const user = userEvent.setup();
      const onSelect = vi.fn();
      const onOpenChange = vi.fn();
      render(<FileMenu onSelect={onSelect} onOpenChange={onOpenChange} />);
      const rename = screen.getByRole('button', { name: 'Rename' });
      rename.focus();

      fireEvent.contextMenu(rename);
      await user.keyboard('{ArrowDown}{Enter}');

      expect(onSelect).toHaveBeenCalledTimes(1);
      expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
      expect(rename).toHaveFocus();
    });

    it('opens from the keyboard with Shift+F10 and highlights the first enabled item', () => {
      render(<FileMenu />);
      const rename = screen.getByRole('button', { name: 'Rename' });
      rename.focus();
      fireEvent.keyDown(rename, { key: 'F10', shiftKey: true });
      expect(screen.getByRole('menuitem', { name: 'Open' })).toHaveFocus();
    });

    it('opens on a held touch', () => {
      vi.useFakeTimers();
      render(<FileMenu />);
      fireEvent.pointerDown(area(), { pointerType: 'touch' });
      act(() => {
        vi.advanceTimersByTime(500);
      });
      expect(screen.getByRole('menu')).toBeInTheDocument();
    });

    it('does nothing when disabled', () => {
      const onOpenChange = vi.fn();
      render(<FileMenu disabled onOpenChange={onOpenChange} />);
      fireEvent.contextMenu(area());
      expect(area()).toHaveAttribute('data-disabled', '');
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    it('is controllable', () => {
      const Controlled = () => {
        const [open, setOpen] = useState(false);
        return (
          <>
            <span data-testid="state">{String(open)}</span>
            <FileMenu open={open} onOpenChange={setOpen} />
          </>
        );
      };
      render(<Controlled />);
      fireEvent.contextMenu(area());
      expect(screen.getByTestId('state')).toHaveTextContent('true');
      fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
      expect(screen.getByTestId('state')).toHaveTextContent('false');
    });

    it('forwards the dismiss callbacks and honours a veto', () => {
      const onEscapeKeyDown = vi.fn((event: KeyboardEvent) => event.preventDefault());
      render(
        <ContextMenu defaultOpen>
          <ContextMenu.Trigger data-testid="area">Area</ContextMenu.Trigger>
          <ContextMenu.Content aria-label="Menu" onEscapeKeyDown={onEscapeKeyDown}>
            <ContextMenu.Item>Open</ContextMenu.Item>
          </ContextMenu.Content>
        </ContextMenu>,
      );
      fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
      expect(onEscapeKeyDown).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('menu')).toBeInTheDocument();
    });
  });

  describe('accessibility', () => {
    it('has no violations closed or open', async () => {
      const { container } = render(<FileMenu />);
      expect(await axe(container)).toHaveNoViolations();

      fireEvent.contextMenu(area());
      await flushPositioning();
      expect(await axe(screen.getByRole('menu'))).toHaveNoViolations();
    });
  });
});
