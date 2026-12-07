import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createPortal } from 'react-dom';
import { useState, type ReactNode } from 'react';
import { Header, HeaderNav, HeaderNavLink, HeaderMenuToggle, useHeaderContext } from '../index';

const renderHeader = (props: Partial<Parameters<typeof Header>[0]> = {}, extra?: ReactNode) =>
  render(
    <Header id="app" {...props}>
      <HeaderMenuToggle aria-label="Menu">≡</HeaderMenuToggle>
      <HeaderNav aria-label="Main">
        <HeaderNavLink href="/" active>
          Home
        </HeaderNavLink>
        <HeaderNavLink href="/flights">Flights</HeaderNavLink>
      </HeaderNav>
      {extra}
    </Header>,
  );

describe('Header', () => {
  it('renders a banner landmark with a labelled navigation', () => {
    renderHeader();
    expect(screen.getByRole('banner')).toHaveAttribute('id', 'app');
    expect(screen.getByRole('navigation', { name: 'Main' })).toHaveAttribute('id', 'app-nav');
  });

  it('supports the compound aliases and the as prop', () => {
    render(
      <Header.Root as="div" data-testid="root">
        <Header.Nav as="div" data-testid="nav">
          <Header.NavLink as="button" type="button">
            Home
          </Header.NavLink>
        </Header.Nav>
        <Header.MenuToggle as="span" aria-label="Menu" />
      </Header.Root>,
    );
    expect(screen.getByTestId('root').tagName).toBe('DIV');
    expect(screen.getByTestId('nav').tagName).toBe('DIV');
    expect(screen.getByRole('button', { name: 'Home' })).toBeInTheDocument();
    expect(Header.Root).toBe(Header);
  });

  it('generates a nav id when no id is given', () => {
    render(
      <Header>
        <HeaderNav aria-label="Main" />
        <HeaderMenuToggle aria-label="Menu" />
      </Header>,
    );
    const navId = screen.getByRole('navigation').id;
    expect(navId).toMatch(/-nav$/);
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-controls', navId);
  });

  it('marks the active link as the current page', () => {
    renderHeader();
    const home = screen.getByRole('link', { name: 'Home' });
    expect(home).toHaveAttribute('aria-current', 'page');
    expect(home).toHaveAttribute('data-active', '');
    const flights = screen.getByRole('link', { name: 'Flights' });
    expect(flights).not.toHaveAttribute('aria-current');
    expect(flights).not.toHaveAttribute('data-active');
  });

  it('lets an explicit aria-current win over active', () => {
    render(
      <Header>
        <HeaderNav aria-label="Main">
          <HeaderNavLink href="/" active aria-current="location">
            Home
          </HeaderNavLink>
        </HeaderNav>
      </Header>,
    );
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'location');
  });

  describe('menu toggle', () => {
    it('toggles the menu (uncontrolled) and wires aria-expanded / aria-controls', async () => {
      const user = userEvent.setup();
      const onOpenChange = jest.fn();
      renderHeader({ onOpenChange });
      const toggle = screen.getByRole('button', { name: 'Menu' });

      expect(toggle).toHaveAttribute('aria-expanded', 'false');
      expect(toggle).toHaveAttribute('aria-controls', 'app-nav');
      expect(toggle).toHaveAttribute('data-state', 'closed');
      expect(screen.getByRole('banner')).toHaveAttribute('data-state', 'closed');
      expect(screen.getByRole('navigation')).toHaveAttribute('data-state', 'closed');

      await user.click(toggle);
      expect(onOpenChange).toHaveBeenCalledTimes(1);
      expect(onOpenChange).toHaveBeenLastCalledWith(true);
      expect(toggle).toHaveAttribute('aria-expanded', 'true');
      expect(toggle).toHaveAttribute('data-state', 'open');
      expect(screen.getByRole('banner')).toHaveAttribute('data-state', 'open');
      expect(screen.getByRole('navigation')).toHaveAttribute('data-state', 'open');

      await user.click(toggle);
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
      expect(toggle).toHaveAttribute('aria-expanded', 'false');
    });

    it('respects defaultOpen', () => {
      renderHeader({ defaultOpen: true });
      expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'true');
    });

    it('follows the controlled open prop', async () => {
      const user = userEvent.setup();
      const onOpenChange = jest.fn();
      const { rerender } = render(
        <Header open={false} onOpenChange={onOpenChange}>
          <HeaderMenuToggle aria-label="Menu" />
        </Header>,
      );
      const toggle = screen.getByRole('button', { name: 'Menu' });
      await user.click(toggle);
      expect(onOpenChange).toHaveBeenCalledWith(true);
      expect(toggle).toHaveAttribute('aria-expanded', 'false');

      rerender(
        <Header open onOpenChange={onOpenChange}>
          <HeaderMenuToggle aria-label="Menu" />
        </Header>,
      );
      expect(toggle).toHaveAttribute('aria-expanded', 'true');
    });

    it('omits aria-controls without a nav and keeps a passed aria-controls', () => {
      const { rerender } = render(
        <Header>
          <HeaderMenuToggle aria-label="Menu" />
        </Header>,
      );
      expect(screen.getByRole('button', { name: 'Menu' })).not.toHaveAttribute('aria-controls');

      rerender(
        <Header>
          <HeaderMenuToggle aria-label="Menu" aria-controls="sidebar" />
          <HeaderNav aria-label="Main" />
        </Header>,
      );
      expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-controls', 'sidebar');
    });

    it('drops aria-controls again when the nav unmounts', () => {
      const { rerender } = renderHeader();
      expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-controls', 'app-nav');
      rerender(
        <Header id="app">
          <HeaderMenuToggle aria-label="Menu" />
        </Header>,
      );
      expect(screen.getByRole('button', { name: 'Menu' })).not.toHaveAttribute('aria-controls');
    });

    it('runs a consumer onClick first and skips the toggle on preventDefault', async () => {
      const user = userEvent.setup();
      const onOpenChange = jest.fn();
      const onClick = jest.fn((event: { preventDefault: () => void }) => event.preventDefault());
      render(
        <Header onOpenChange={onOpenChange}>
          <HeaderMenuToggle aria-label="Menu" onClick={onClick} />
        </Header>,
      );
      await user.click(screen.getByRole('button', { name: 'Menu' }));
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    it('passes isOpen to render-function children', async () => {
      const user = userEvent.setup();
      render(
        <Header>
          <HeaderMenuToggle>{({ isOpen }) => (isOpen ? 'Close' : 'Open')}</HeaderMenuToggle>
        </Header>,
      );
      await user.click(screen.getByRole('button', { name: 'Open' }));
      expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
    });

    it('forwards the consumer ref', () => {
      let node: HTMLElement | null = null;
      render(
        <Header>
          <HeaderMenuToggle
            aria-label="Menu"
            ref={(el: HTMLButtonElement | null) => {
              node = el;
            }}
          />
        </Header>,
      );
      expect(node).toBe(screen.getByRole('button', { name: 'Menu' }));
    });
  });

  describe('closing', () => {
    it('closes on Escape inside the header and refocuses the toggle', async () => {
      const user = userEvent.setup();
      renderHeader({ defaultOpen: true });
      await user.click(screen.getByRole('link', { name: 'Flights' }).parentElement as HTMLElement);
      screen.getByRole('link', { name: 'Home' }).focus();
      await user.keyboard('{Escape}');
      const toggle = screen.getByRole('button', { name: 'Menu' });
      expect(toggle).toHaveAttribute('aria-expanded', 'false');
      expect(toggle).toHaveFocus();
    });

    it('ignores Escape while closed and other keys while open', async () => {
      const user = userEvent.setup();
      const onOpenChange = jest.fn();
      renderHeader({ onOpenChange });
      screen.getByRole('link', { name: 'Home' }).focus();
      await user.keyboard('{Escape}');
      expect(onOpenChange).not.toHaveBeenCalled();

      await user.click(screen.getByRole('button', { name: 'Menu' }));
      onOpenChange.mockClear();
      screen.getByRole('link', { name: 'Home' }).focus();
      await user.keyboard('a');
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    it('keeps the menu open when the consumer onKeyDown prevents Escape', async () => {
      const user = userEvent.setup();
      const onKeyDown = jest.fn((event: { preventDefault: () => void }) => event.preventDefault());
      renderHeader({ defaultOpen: true, onKeyDown });
      screen.getByRole('link', { name: 'Home' }).focus();
      await user.keyboard('{Escape}');
      expect(onKeyDown).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'true');
    });

    it('ignores Escape from portalled content', async () => {
      const user = userEvent.setup();
      renderHeader(
        { defaultOpen: true },
        createPortal(
          <button type="button" data-testid="portalled">
            Popup
          </button>,
          document.body,
        ),
      );
      screen.getByTestId('portalled').focus();
      await user.keyboard('{Escape}');
      expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'true');
    });

    it('closes when a link is pressed while open, after the consumer onClick', async () => {
      const user = userEvent.setup();
      const calls: string[] = [];
      const onOpenChange = jest.fn(() => calls.push('change'));
      const onClick = jest.fn(() => calls.push('click'));
      render(
        <Header defaultOpen onOpenChange={onOpenChange}>
          <HeaderNav aria-label="Main">
            <HeaderNavLink as="button" type="button" onClick={onClick}>
              Home
            </HeaderNavLink>
          </HeaderNav>
        </Header>,
      );
      await user.click(screen.getByRole('button', { name: 'Home' }));
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(calls).toEqual(['click', 'change']);
    });

    it('does not report a change when a link is pressed while closed', async () => {
      const user = userEvent.setup();
      const onOpenChange = jest.fn();
      render(
        <Header onOpenChange={onOpenChange}>
          <HeaderNav aria-label="Main">
            <HeaderNavLink as="button" type="button">
              Home
            </HeaderNavLink>
          </HeaderNav>
        </Header>,
      );
      await user.click(screen.getByRole('button', { name: 'Home' }));
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    it('closes the menu when a link onClick prevents default (router links)', async () => {
      const user = userEvent.setup();
      const onOpenChange = jest.fn();
      render(
        <Header defaultOpen onOpenChange={onOpenChange}>
          <HeaderNav aria-label="Main">
            <HeaderNavLink href="/home" onClick={(event: { preventDefault: () => void }) => event.preventDefault()}>
              Home
            </HeaderNavLink>
          </HeaderNav>
        </Header>,
      );
      await user.click(screen.getByRole('link', { name: 'Home' }));
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });
  });

  it('exposes the context to custom parts', async () => {
    const user = userEvent.setup();
    const Probe = () => {
      const { isOpen, setOpen } = useHeaderContext();
      return (
        <button type="button" onClick={() => setOpen(!isOpen)}>
          {isOpen ? 'probe open' : 'probe closed'}
        </button>
      );
    };
    const Controlled = () => {
      const [open, setOpen] = useState(false);
      return (
        <Header open={open} onOpenChange={setOpen}>
          <Probe />
        </Header>
      );
    };
    render(<Controlled />);
    await user.click(screen.getByRole('button', { name: 'probe closed' }));
    expect(screen.getByRole('button', { name: 'probe open' })).toBeInTheDocument();
  });

  it('throws when a part renders outside Header', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<HeaderNav />)).toThrow('Header components must be used within a Header');
    spy.mockRestore();
  });
});
