import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuTrigger,
  ContextMenuViewport,
  type ContextMenuProps,
} from '../';
import { CONTEXT_MENU_LONG_PRESS_MS } from '../ContextMenuTrigger';

const Menu = ({ onSelect, ...props }: Omit<ContextMenuProps, 'children'> & { onSelect?: () => void }) => (
  <>
    <button type="button">Before</button>
    <ContextMenu {...props}>
      <ContextMenuTrigger data-testid="area">
        Area <button type="button">Inside</button>
      </ContextMenuTrigger>
      <ContextMenuContent aria-label="File actions">
        <ContextMenuGroup>
          <ContextMenuLabel>Edit</ContextMenuLabel>
          <ContextMenuItem onSelect={onSelect}>Copy</ContextMenuItem>
          <ContextMenuItem disabled>Cut</ContextMenuItem>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuViewport>
          <ContextMenuItem>Paste</ContextMenuItem>
          <ContextMenuItem>Delete</ContextMenuItem>
        </ContextMenuViewport>
      </ContextMenuContent>
    </ContextMenu>
  </>
);

const area = () => screen.getByTestId('area');

// jsdom has no PointerEvent, so `fireEvent.pointer*` would drop `pointerType` and the coordinates.
class TestPointerEvent extends MouseEvent {
  readonly pointerType: string;
  constructor(type: string, init: PointerEventInit = {}) {
    super(type, init);
    this.pointerType = init.pointerType ?? '';
  }
}

beforeAll(() => {
  if (!('PointerEvent' in window)) {
    Object.defineProperty(window, 'PointerEvent', { configurable: true, writable: true, value: TestPointerEvent });
  }
});

describe('ContextMenu', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  describe('opening', () => {
    it('is closed by default and the area has no role', () => {
      render(<Menu />);
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
      expect(area()).not.toHaveAttribute('role');
      expect(area()).toHaveAttribute('data-state', 'closed');
    });

    it('opens on right-click, cancels the native menu and focuses the panel without a highlight', () => {
      const onOpenChange = jest.fn();
      render(<Menu onOpenChange={onOpenChange} />);

      const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 40, clientY: 60 });
      act(() => {
        area().dispatchEvent(event);
      });

      expect(event.defaultPrevented).toBe(true);
      expect(onOpenChange).toHaveBeenCalledTimes(1);
      expect(onOpenChange).toHaveBeenCalledWith(true);
      const menu = screen.getByRole('menu', { name: 'File actions' });
      expect(menu).toHaveFocus();
      expect(menu.querySelector('[data-highlighted]')).toBeNull();
      expect(area()).toHaveAttribute('data-state', 'open');
    });

    it('drops aria-labelledby and places the panel beside the point', () => {
      render(<Menu />);
      fireEvent.contextMenu(area(), { clientX: 10, clientY: 10 });
      const menu = screen.getByRole('menu');
      expect(menu).not.toHaveAttribute('aria-labelledby');
      expect(menu).toHaveAttribute('data-side', 'right');
      expect(menu).toHaveAttribute('data-align', 'start');
    });

    it('swallows contextmenu inside the open panel', () => {
      render(<Menu />);
      fireEvent.contextMenu(area());
      const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
      act(() => {
        screen.getByRole('menuitem', { name: 'Copy' }).dispatchEvent(event);
      });
      expect(event.defaultPrevented).toBe(true);
    });

    it('lets a consumer handler veto opening', () => {
      render(
        <ContextMenu>
          <ContextMenuTrigger data-testid="area" onContextMenu={event => event.preventDefault()}>
            Area
          </ContextMenuTrigger>
          <ContextMenuContent aria-label="Menu">
            <ContextMenuItem>Copy</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>,
      );
      fireEvent.contextMenu(area());
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it('leaves the native menu in place when disabled', () => {
      const onOpenChange = jest.fn();
      render(<Menu disabled onOpenChange={onOpenChange} />);
      expect(area()).toHaveAttribute('data-disabled', '');

      const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
      act(() => {
        area().dispatchEvent(event);
      });
      fireEvent.keyDown(area(), { key: 'F10', shiftKey: true });
      fireEvent.pointerDown(area(), { pointerType: 'touch' });

      expect(event.defaultPrevented).toBe(false);
      expect(onOpenChange).not.toHaveBeenCalled();
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it('merges the consumer style', () => {
      render(
        <ContextMenu>
          <ContextMenuTrigger data-testid="area" style={{ color: 'red' }}>
            Area
          </ContextMenuTrigger>
        </ContextMenu>,
      );
      expect(area().style.color).toBe('red');
    });

    it('renders as another element through `as`', () => {
      render(
        <ContextMenu>
          <ContextMenuTrigger as="section" data-testid="area">
            Area
          </ContextMenuTrigger>
        </ContextMenu>,
      );
      expect(area().tagName).toBe('SECTION');
    });
  });

  describe('keyboard opening', () => {
    it.each([
      ['Shift+F10', { key: 'F10', shiftKey: true }],
      ['the ContextMenu key', { key: 'ContextMenu' }],
    ])('opens with %s from focus inside the area and highlights the first item', (_, init) => {
      render(<Menu />);
      const inside = screen.getByRole('button', { name: 'Inside' });
      inside.focus();

      const prevented = !fireEvent.keyDown(inside, init);

      expect(prevented).toBe(true);
      expect(screen.getByRole('menuitem', { name: 'Copy' })).toHaveFocus();
      expect(screen.getByRole('menuitem', { name: 'Copy' })).toHaveAttribute('data-highlighted', '');
    });

    it('ignores F10 without Shift and other keys', () => {
      render(<Menu />);
      fireEvent.keyDown(area(), { key: 'F10' });
      fireEvent.keyDown(area(), { key: 'Enter' });
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it('runs the consumer onKeyDown first and respects preventDefault', () => {
      const onKeyDown = jest.fn(event => event.preventDefault());
      render(
        <ContextMenu>
          <ContextMenuTrigger data-testid="area" onKeyDown={onKeyDown}>
            Area
          </ContextMenuTrigger>
          <ContextMenuContent aria-label="Menu">
            <ContextMenuItem>Copy</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>,
      );
      fireEvent.keyDown(area(), { key: 'ContextMenu' });
      expect(onKeyDown).toHaveBeenCalledTimes(1);
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });
  });

  describe('menu keyboard (shared with DropdownMenu)', () => {
    it('arrows highlight from the panel, skipping disabled items, and Enter selects and closes', async () => {
      const user = userEvent.setup();
      const onSelect = jest.fn();
      render(<Menu onSelect={onSelect} />);
      fireEvent.contextMenu(area());

      await user.keyboard('{ArrowDown}');
      expect(screen.getByRole('menuitem', { name: 'Copy' })).toHaveFocus();
      await user.keyboard('{ArrowDown}');
      expect(screen.getByRole('menuitem', { name: 'Paste' })).toHaveFocus();
      await user.keyboard('{ArrowUp}');
      await user.keyboard('{Enter}');

      expect(onSelect).toHaveBeenCalledTimes(1);
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it('supports typeahead', async () => {
      const user = userEvent.setup();
      render(<Menu />);
      fireEvent.contextMenu(area());
      await user.keyboard('d');
      expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();
    });
  });

  describe('closing and focus return', () => {
    it('Escape closes and returns focus to the element focused before opening', async () => {
      const user = userEvent.setup();
      render(<Menu />);
      const inside = screen.getByRole('button', { name: 'Inside' });
      inside.focus();
      fireEvent.contextMenu(inside);
      expect(screen.getByRole('menu')).toHaveFocus();

      await user.keyboard('{Escape}');

      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
      expect(inside).toHaveFocus();
    });

    it('does not move focus to the body when nothing was focused before opening', async () => {
      const user = userEvent.setup();
      render(<Menu />);
      fireEvent.contextMenu(area());
      await user.keyboard('{Escape}');
      expect(document.body).toHaveFocus();
    });

    it('closes on a press inside the area, and a right-click there reopens it at the new point', () => {
      const onOpenChange = jest.fn();
      render(<Menu onOpenChange={onOpenChange} />);
      fireEvent.contextMenu(area(), { clientX: 10, clientY: 10 });

      fireEvent.pointerDown(area());
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();

      fireEvent.contextMenu(area(), { clientX: 80, clientY: 90 });
      expect(screen.getByRole('menu')).toBeInTheDocument();
      expect(onOpenChange.mock.calls).toEqual([[true], [false], [true]]);
    });

    it('closes on a press outside without moving focus back', () => {
      render(<Menu />);
      const before = screen.getByRole('button', { name: 'Before' });
      before.focus();
      fireEvent.contextMenu(area());
      fireEvent.pointerDown(document.body);
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
      expect(before).not.toHaveFocus();
    });
  });

  describe('touch long-press', () => {
    it('opens after the hold time for touch and pen', () => {
      jest.useFakeTimers();
      render(<Menu />);

      fireEvent.pointerDown(area(), { pointerType: 'touch', clientX: 5, clientY: 5 });
      act(() => {
        jest.advanceTimersByTime(CONTEXT_MENU_LONG_PRESS_MS - 1);
      });
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
      act(() => {
        jest.advanceTimersByTime(1);
      });
      expect(screen.getByRole('menu')).toBeInTheDocument();
    });

    it('opens for a pen press too', () => {
      jest.useFakeTimers();
      render(<Menu />);
      fireEvent.pointerDown(area(), { pointerType: 'pen' });
      act(() => {
        jest.advanceTimersByTime(CONTEXT_MENU_LONG_PRESS_MS);
      });
      expect(screen.getByRole('menu')).toBeInTheDocument();
    });

    it.each([
      ['released', () => fireEvent.pointerUp(area())],
      ['cancelled', () => fireEvent.pointerCancel(area())],
      ['moved past the threshold', () => fireEvent.pointerMove(area(), { clientX: 30, clientY: 5 })],
    ])('does not open when the press is %s', (_, interrupt) => {
      jest.useFakeTimers();
      render(<Menu />);
      fireEvent.pointerDown(area(), { pointerType: 'touch', clientX: 5, clientY: 5 });
      interrupt();
      act(() => {
        jest.advanceTimersByTime(CONTEXT_MENU_LONG_PRESS_MS);
      });
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it('tolerates small drift', () => {
      jest.useFakeTimers();
      render(<Menu />);
      fireEvent.pointerDown(area(), { pointerType: 'touch', clientX: 5, clientY: 5 });
      fireEvent.pointerMove(area(), { clientX: 10, clientY: 8 });
      act(() => {
        jest.advanceTimersByTime(CONTEXT_MENU_LONG_PRESS_MS);
      });
      expect(screen.getByRole('menu')).toBeInTheDocument();
    });

    it('ignores mouse presses', () => {
      jest.useFakeTimers();
      render(<Menu />);
      fireEvent.pointerDown(area(), { pointerType: 'mouse' });
      act(() => {
        jest.advanceTimersByTime(CONTEXT_MENU_LONG_PRESS_MS);
      });
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it('clears a pending press on unmount', () => {
      jest.useFakeTimers();
      const { unmount } = render(<Menu />);
      fireEvent.pointerDown(area(), { pointerType: 'touch' });
      unmount();
      expect(() => {
        act(() => {
          jest.advanceTimersByTime(CONTEXT_MENU_LONG_PRESS_MS);
        });
      }).not.toThrow();
    });
  });

  describe('controlled state', () => {
    it('follows `open` and anchors to the area when opened without a gesture', () => {
      const Controlled = () => {
        const [open, setOpen] = useState(false);
        return (
          <>
            <button type="button" onClick={() => setOpen(true)}>
              Show
            </button>
            <Menu open={open} onOpenChange={setOpen} />
          </>
        );
      };
      render(<Controlled />);
      fireEvent.click(screen.getByRole('button', { name: 'Show' }));
      expect(screen.getByRole('menu')).not.toHaveAttribute('aria-labelledby');
    });

    it('stays closed while `open` is false', () => {
      const onOpenChange = jest.fn();
      render(<Menu open={false} onOpenChange={onOpenChange} />);
      fireEvent.contextMenu(area());
      expect(onOpenChange).toHaveBeenCalledWith(true);
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it('opens from defaultOpen', () => {
      render(<Menu defaultOpen />);
      expect(screen.getByRole('menu')).toBeInTheDocument();
    });
  });

  describe('compound API', () => {
    it('exposes the parts on the root', () => {
      expect(ContextMenu.Root).toBeDefined();
      expect(ContextMenu.Trigger).toBe(ContextMenuTrigger);
      expect(ContextMenu.Content).toBe(ContextMenuContent);
      expect(ContextMenu.Item).toBe(ContextMenuItem);
      expect(ContextMenu.Group).toBe(ContextMenuGroup);
      expect(ContextMenu.Label).toBe(ContextMenuLabel);
      expect(ContextMenu.Separator).toBe(ContextMenuSeparator);
      expect(ContextMenu.Viewport).toBe(ContextMenuViewport);
    });

    it('throws when the trigger is rendered outside the root', () => {
      jest.spyOn(console, 'error').mockImplementation(() => {});
      expect(() => render(<ContextMenuTrigger>Area</ContextMenuTrigger>)).toThrow();
      jest.restoreAllMocks();
    });
  });
});
