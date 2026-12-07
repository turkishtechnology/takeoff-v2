import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  Sidebar,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarItem,
  SidebarSubmenu,
  SidebarSubmenuContent,
  SidebarSubmenuTrigger,
  SidebarTrigger,
  useSidebarContext,
  type SidebarProps,
} from '../index';

const Example = (props: Partial<SidebarProps>) => (
  <Sidebar {...props}>
    <SidebarTrigger>{({ collapsed }) => (collapsed ? 'Expand' : 'Collapse')}</SidebarTrigger>
    <input aria-label="Search" />
    <SidebarGroup>
      <SidebarGroupLabel>Main</SidebarGroupLabel>
      <SidebarItem href="/home" current>
        Home
      </SidebarItem>
      <SidebarItem href="/flights" disabled>
        Flights
      </SidebarItem>
      <SidebarItem as="button">Reports</SidebarItem>
      <SidebarSubmenu>
        <SidebarSubmenuTrigger>{({ isOpen }) => `Settings ${isOpen ? 'open' : 'closed'}`}</SidebarSubmenuTrigger>
        <SidebarSubmenuContent>
          <SidebarItem href="/profile">Profile</SidebarItem>
          <SidebarItem href="/security">Security</SidebarItem>
        </SidebarSubmenuContent>
      </SidebarSubmenu>
    </SidebarGroup>
  </Sidebar>
);

describe('Sidebar', () => {
  describe('root', () => {
    it('renders a navigation landmark named "Sidebar" by default', () => {
      render(<Example />);
      const nav = screen.getByRole('navigation', { name: 'Sidebar' });
      expect(nav.tagName).toBe('NAV');
      expect(nav).toHaveAttribute('data-state', 'expanded');
      expect(nav).not.toHaveAttribute('data-collapsed');
    });

    it('takes a custom name, element and id', () => {
      render(<Example as="aside" aria-label="Main menu" id="menu" />);
      const root = screen.getByLabelText('Main menu');
      expect(root.tagName).toBe('ASIDE');
      expect(root).toHaveAttribute('id', 'menu');
      expect(screen.getByRole('button', { name: 'Collapse' })).toHaveAttribute('aria-controls', 'menu');
    });

    it('toggles when uncontrolled and reports every change', async () => {
      const onCollapsedChange = jest.fn();
      render(<Example onCollapsedChange={onCollapsedChange} />);
      const trigger = screen.getByRole('button', { name: 'Collapse' });
      expect(trigger).toHaveAttribute('aria-expanded', 'true');
      expect(trigger).toHaveAttribute('data-state', 'expanded');

      await userEvent.click(trigger);
      expect(onCollapsedChange).toHaveBeenCalledTimes(1);
      expect(onCollapsedChange).toHaveBeenLastCalledWith(true);
      expect(screen.getByRole('navigation')).toHaveAttribute('data-state', 'collapsed');
      expect(screen.getByRole('navigation')).toHaveAttribute('data-collapsed', '');
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
      expect(trigger).toHaveTextContent('Expand');

      await userEvent.click(trigger);
      expect(onCollapsedChange).toHaveBeenLastCalledWith(false);
    });

    it('starts collapsed with defaultCollapsed', () => {
      render(<Example defaultCollapsed />);
      expect(screen.getByRole('navigation')).toHaveAttribute('data-state', 'collapsed');
    });

    it('follows the controlled value', async () => {
      const onCollapsedChange = jest.fn();
      const { rerender } = render(<Example collapsed onCollapsedChange={onCollapsedChange} />);
      await userEvent.click(screen.getByRole('button', { name: 'Expand' }));
      expect(onCollapsedChange).toHaveBeenCalledWith(false);
      expect(screen.getByRole('navigation')).toHaveAttribute('data-state', 'collapsed');
      rerender(<Example collapsed={false} onCollapsedChange={onCollapsedChange} />);
      expect(screen.getByRole('navigation')).toHaveAttribute('data-state', 'expanded');
    });

    it('works with a stateful parent', async () => {
      const Controlled = () => {
        const [collapsed, setCollapsed] = useState(false);
        return <Example collapsed={collapsed} onCollapsedChange={setCollapsed} />;
      };
      render(<Controlled />);
      await userEvent.click(screen.getByRole('button', { name: 'Collapse' }));
      expect(screen.getByRole('navigation')).toHaveAttribute('data-state', 'collapsed');
    });

    it('lets a trigger onClick cancel the toggle', async () => {
      const onCollapsedChange = jest.fn();
      render(
        <Sidebar onCollapsedChange={onCollapsedChange}>
          <SidebarTrigger onClick={event => event.preventDefault()}>Toggle</SidebarTrigger>
        </Sidebar>,
      );
      await userEvent.click(screen.getByRole('button', { name: 'Toggle' }));
      expect(onCollapsedChange).not.toHaveBeenCalled();
    });

    it('exposes the state through useSidebarContext', async () => {
      const Probe = () => {
        const { collapsed, setCollapsed } = useSidebarContext();
        return <button onClick={() => setCollapsed(!collapsed)}>{collapsed ? 'is collapsed' : 'is expanded'}</button>;
      };
      render(
        <Sidebar>
          <Probe />
        </Sidebar>,
      );
      await userEvent.click(screen.getByRole('button', { name: 'is expanded' }));
      expect(screen.getByRole('button', { name: 'is collapsed' })).toBeInTheDocument();
    });

    it('throws when a part is used outside a Sidebar', () => {
      const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
      expect(() => render(<SidebarItem href="/">Home</SidebarItem>)).toThrow('Sidebar components must be used within a Sidebar');
      expect(() => render(<SidebarGroupLabel>Main</SidebarGroupLabel>)).toThrow('SidebarGroupLabel must be used within a SidebarGroup');
      spy.mockRestore();
    });
  });

  describe('items', () => {
    it('marks the current item with aria-current', () => {
      render(<Example />);
      const home = screen.getByRole('link', { name: 'Home' });
      expect(home).toHaveAttribute('aria-current', 'page');
      expect(home).toHaveAttribute('data-current', '');
      expect(home).toHaveAttribute('href', '/home');
      expect(screen.getByRole('button', { name: 'Reports' })).not.toHaveAttribute('aria-current');
    });

    it('disables a link: no href, no tab stop, aria-disabled, click cancelled', async () => {
      const onClick = jest.fn();
      render(
        <Sidebar>
          <SidebarItem href="/flights" disabled onClick={onClick}>
            Flights
          </SidebarItem>
        </Sidebar>,
      );
      const flights = screen.getByText('Flights');
      expect(flights).not.toHaveAttribute('href');
      expect(flights).toHaveAttribute('aria-disabled', 'true');
      expect(flights).toHaveAttribute('tabindex', '-1');
      expect(flights).toHaveAttribute('data-disabled', '');
      await userEvent.click(flights);
      expect(onClick).not.toHaveBeenCalled();
    });

    it('disables a button item natively', () => {
      render(
        <Sidebar>
          <SidebarItem as="button" disabled>
            Reports
          </SidebarItem>
        </Sidebar>,
      );
      const reports = screen.getByRole('button', { name: 'Reports' });
      expect(reports).toBeDisabled();
      expect(reports).toHaveAttribute('type', 'button');
      expect(reports).not.toHaveAttribute('aria-disabled');
    });

    it('calls onClick for an enabled item', async () => {
      const onClick = jest.fn();
      render(
        <Sidebar>
          <SidebarItem as="button" onClick={onClick}>
            Reports
          </SidebarItem>
        </Sidebar>,
      );
      await userEvent.click(screen.getByRole('button', { name: 'Reports' }));
      expect(onClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('groups', () => {
    it('is labelled by its label', () => {
      render(<Example />);
      expect(screen.getByRole('group', { name: 'Main' })).toBeInTheDocument();
    });

    it('has no aria-labelledby without a label', () => {
      render(
        <Sidebar>
          <SidebarGroup data-testid="group">
            <SidebarItem href="/">Home</SidebarItem>
          </SidebarGroup>
        </Sidebar>,
      );
      expect(screen.getByTestId('group')).not.toHaveAttribute('aria-labelledby');
    });

    it('drops aria-labelledby when the label unmounts', () => {
      const { rerender } = render(
        <Sidebar>
          <SidebarGroup data-testid="group">
            <SidebarGroupLabel>Main</SidebarGroupLabel>
          </SidebarGroup>
        </Sidebar>,
      );
      expect(screen.getByTestId('group')).toHaveAttribute('aria-labelledby');
      rerender(
        <Sidebar>
          <SidebarGroup data-testid="group" />
        </Sidebar>,
      );
      expect(screen.getByTestId('group')).not.toHaveAttribute('aria-labelledby');
    });
  });

  describe('keyboard', () => {
    it('moves focus between enabled items with arrows, Home and End', async () => {
      render(<Example defaultCollapsed={false} />);
      const home = screen.getByRole('link', { name: 'Home' });
      home.focus();

      await userEvent.keyboard('{ArrowDown}');
      expect(screen.getByRole('button', { name: 'Reports' })).toHaveFocus();
      await userEvent.keyboard('{ArrowDown}');
      expect(screen.getByRole('button', { name: 'Settings closed' })).toHaveFocus();
      await userEvent.keyboard('{ArrowDown}');
      expect(screen.getByRole('button', { name: 'Settings closed' })).toHaveFocus();
      await userEvent.keyboard('{ArrowUp}');
      expect(screen.getByRole('button', { name: 'Reports' })).toHaveFocus();
      await userEvent.keyboard('{End}');
      expect(screen.getByRole('button', { name: 'Settings closed' })).toHaveFocus();
      await userEvent.keyboard('{Home}');
      expect(home).toHaveFocus();
      await userEvent.keyboard('{ArrowUp}');
      expect(home).toHaveFocus();
    });

    it('reaches nested items of an open submenu', async () => {
      render(<Example />);
      await userEvent.click(screen.getByRole('button', { name: 'Settings closed' }));
      await userEvent.keyboard('{ArrowDown}');
      expect(screen.getByRole('link', { name: 'Profile' })).toHaveFocus();
      await userEvent.keyboard('{End}');
      expect(screen.getByRole('link', { name: 'Security' })).toHaveFocus();
    });

    it('leaves arrows alone outside items and when the consumer handles them', async () => {
      const onKeyDown = jest.fn(event => {
        if (event.key === 'End') event.preventDefault();
      });
      render(<Example onKeyDown={onKeyDown} />);
      const search = screen.getByRole('textbox', { name: 'Search' });
      search.focus();
      await userEvent.keyboard('{ArrowDown}');
      expect(search).toHaveFocus();

      const home = screen.getByRole('link', { name: 'Home' });
      home.focus();
      await userEvent.keyboard('{End}');
      expect(home).toHaveFocus();
      await userEvent.keyboard('a');
      expect(home).toHaveFocus();
      expect(onKeyDown).toHaveBeenCalledTimes(3);
    });
  });

  describe('submenu', () => {
    it('toggles its nested items', async () => {
      const onOpenChange = jest.fn();
      render(
        <Sidebar>
          <SidebarSubmenu onOpenChange={onOpenChange}>
            <SidebarSubmenuTrigger>Settings</SidebarSubmenuTrigger>
            <SidebarSubmenuContent>
              <SidebarItem href="/profile">Profile</SidebarItem>
            </SidebarSubmenuContent>
          </SidebarSubmenu>
        </Sidebar>,
      );
      const trigger = screen.getByRole('button', { name: 'Settings' });
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
      expect(trigger).not.toHaveAttribute('aria-controls');
      expect(screen.queryByRole('link', { name: 'Profile' })).not.toBeInTheDocument();

      await userEvent.click(trigger);
      expect(onOpenChange).toHaveBeenLastCalledWith(true);
      expect(trigger).toHaveAttribute('aria-expanded', 'true');
      expect(trigger).toHaveAttribute('data-state', 'open');
      const profile = screen.getByRole('link', { name: 'Profile' });
      expect(trigger.getAttribute('aria-controls')).toBe(profile.parentElement?.id);

      await userEvent.click(trigger);
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
      expect(screen.queryByRole('link', { name: 'Profile' })).not.toBeInTheDocument();
    });

    it('hides nested items while collapsed and expands the sidebar on press', async () => {
      const onCollapsedChange = jest.fn();
      render(
        <Sidebar defaultCollapsed onCollapsedChange={onCollapsedChange}>
          <SidebarSubmenu defaultOpen>
            <SidebarSubmenuTrigger>{({ isOpen }) => `Settings ${isOpen ? 'open' : 'closed'}`}</SidebarSubmenuTrigger>
            <SidebarSubmenuContent>
              <SidebarItem href="/profile">Profile</SidebarItem>
            </SidebarSubmenuContent>
          </SidebarSubmenu>
        </Sidebar>,
      );
      const trigger = screen.getByRole('button', { name: 'Settings closed' });
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
      expect(screen.queryByRole('link', { name: 'Profile' })).not.toBeInTheDocument();

      await userEvent.click(trigger);
      expect(onCollapsedChange).toHaveBeenCalledWith(false);
      expect(trigger).toHaveAccessibleName('Settings open');
      expect(screen.getByRole('link', { name: 'Profile' })).toBeInTheDocument();
    });

    it('opens a closed submenu when pressed in a collapsed sidebar', async () => {
      render(
        <Sidebar defaultCollapsed>
          <SidebarSubmenu>
            <SidebarSubmenuTrigger>Settings</SidebarSubmenuTrigger>
            <SidebarSubmenuContent>
              <SidebarItem href="/profile">Profile</SidebarItem>
            </SidebarSubmenuContent>
          </SidebarSubmenu>
        </Sidebar>,
      );
      await userEvent.click(screen.getByRole('button', { name: 'Settings' }));
      expect(screen.getByRole('link', { name: 'Profile' })).toBeInTheDocument();
    });

    it('stays shut when disabled or when onClick cancels', async () => {
      render(
        <Sidebar>
          <SidebarSubmenu disabled>
            <SidebarSubmenuTrigger>Disabled</SidebarSubmenuTrigger>
            <SidebarSubmenuContent>
              <SidebarItem href="/a">A</SidebarItem>
            </SidebarSubmenuContent>
          </SidebarSubmenu>
          <SidebarSubmenu>
            <SidebarSubmenuTrigger onClick={event => event.preventDefault()}>Cancelled</SidebarSubmenuTrigger>
            <SidebarSubmenuContent>
              <SidebarItem href="/b">B</SidebarItem>
            </SidebarSubmenuContent>
          </SidebarSubmenu>
        </Sidebar>,
      );
      expect(screen.getByRole('button', { name: 'Disabled' })).toBeDisabled();
      await userEvent.click(screen.getByRole('button', { name: 'Cancelled' }));
      expect(screen.queryByRole('link', { name: 'B' })).not.toBeInTheDocument();
    });
  });
});
