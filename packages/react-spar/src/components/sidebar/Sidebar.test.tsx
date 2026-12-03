import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { axe } from 'vitest-axe';
import { describe, expect, it, vi } from 'vitest';

import { TakeoffSparProvider } from '../../provider';
import { render, screen } from '../../test-utils';

import { Sidebar, type SidebarProps } from './index';

const Icon = () => <svg data-testid="icon" aria-hidden="true" />;

const Example = (props: Partial<SidebarProps>) => (
  <Sidebar {...props}>
    <Sidebar.Header type="light">
      {({ collapsed }) => (
        <>
          <span>{collapsed ? 'Mark' : 'Logo'}</span>
          <Sidebar.Trigger />
        </>
      )}
    </Sidebar.Header>
    <Sidebar.Search>
      <input aria-label="Search" />
    </Sidebar.Search>
    <Sidebar.Content>
      <Sidebar.Group>
        <Sidebar.GroupLabel>Main</Sidebar.GroupLabel>
        <Sidebar.Item href="/home" current startContent={<Icon />}>
          Home
        </Sidebar.Item>
        <Sidebar.Item href="/flights" disabled endContent={<span>3</span>}>
          Flights
        </Sidebar.Item>
        <Sidebar.Submenu>
          <Sidebar.SubmenuTrigger startContent={<Icon />}>Settings</Sidebar.SubmenuTrigger>
          <Sidebar.SubmenuContent>
            <Sidebar.Item href="/profile">Profile</Sidebar.Item>
          </Sidebar.SubmenuContent>
        </Sidebar.Submenu>
      </Sidebar.Group>
    </Sidebar.Content>
    <Sidebar.Footer type="divided">{({ collapsed }) => (collapsed ? 'EA' : 'Emre Arslan')}</Sidebar.Footer>
  </Sidebar>
);

describe('Sidebar', () => {
  describe('rendering', () => {
    it('renders the anatomy with its classes and slots', () => {
      const { container } = render(<Example />);
      const nav = screen.getByRole('navigation', { name: 'Sidebar' });
      expect(nav).toHaveClass('tk-sidebar');
      expect(nav).toHaveAttribute('data-slot', 'root');
      expect(nav).toHaveAttribute('data-size', 'base');
      expect(nav).toHaveAttribute('data-state', 'expanded');

      for (const [className, slot] of [
        ['tk-sidebar-header', 'root'],
        ['tk-sidebar-trigger', 'root'],
        ['tk-sidebar-search', 'root'],
        ['tk-sidebar-content', 'root'],
        ['tk-sidebar-group', 'root'],
        ['tk-sidebar-group-label', 'root'],
        ['tk-sidebar-item', 'root'],
        ['tk-sidebar-item-start-content', 'start-content'],
        ['tk-sidebar-item-label', 'label'],
        ['tk-sidebar-item-end-content', 'end-content'],
        ['tk-sidebar-submenu', 'root'],
        ['tk-sidebar-submenu-trigger', 'root'],
        ['tk-sidebar-submenu-trigger-start-content', 'start-content'],
        ['tk-sidebar-submenu-trigger-label', 'label'],
        ['tk-sidebar-submenu-trigger-indicator', 'indicator'],
        ['tk-sidebar-footer', 'root'],
      ]) {
        expect(container.querySelector(`.${className}`), className).toHaveAttribute('data-slot', slot);
      }

      expect(container.querySelector('.tk-sidebar-header')).toHaveAttribute('data-type', 'light');
      expect(container.querySelector('.tk-sidebar-footer')).toHaveAttribute('data-type', 'divided');
      expect(screen.getByRole('search')).toHaveClass('tk-sidebar-search');
      expect(screen.getByRole('group', { name: 'Main' })).toHaveClass('tk-sidebar-group');
      expect(container.querySelector('.tk-sidebar-submenu-trigger-indicator')).toHaveAttribute('aria-hidden', 'true');
    });

    it('defaults band types to basic and takes a size', () => {
      const { container } = render(
        <Sidebar size="large">
          <Sidebar.Header>Logo</Sidebar.Header>
          <Sidebar.Footer>User</Sidebar.Footer>
        </Sidebar>,
      );
      expect(screen.getByRole('navigation')).toHaveAttribute('data-size', 'large');
      expect(container.querySelector('.tk-sidebar-header')).toHaveAttribute('data-type', 'basic');
      expect(container.querySelector('.tk-sidebar-footer')).toHaveAttribute('data-type', 'basic');
    });

    it('marks the current item and disables items through Spar', () => {
      render(<Example />);
      expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
      const flights = screen.getByText('Flights').closest('a');
      expect(flights).toHaveAttribute('aria-disabled', 'true');
      expect(flights).not.toHaveAttribute('href');
    });

    it('skips empty start and end content', () => {
      const { container } = render(
        <Sidebar>
          <Sidebar.Item href="/">Home</Sidebar.Item>
          <Sidebar.Submenu>
            <Sidebar.SubmenuTrigger>Settings</Sidebar.SubmenuTrigger>
          </Sidebar.Submenu>
        </Sidebar>,
      );
      expect(container.querySelector('.tk-sidebar-item-start-content')).toBeNull();
      expect(container.querySelector('.tk-sidebar-item-end-content')).toBeNull();
      expect(container.querySelector('.tk-sidebar-submenu-trigger-start-content')).toBeNull();
    });

    it('renders items as buttons with as', async () => {
      const onClick = vi.fn();
      render(
        <Sidebar>
          <Sidebar.Item as="button" onClick={onClick}>
            Log out
          </Sidebar.Item>
        </Sidebar>,
      );
      await userEvent.click(screen.getByRole('button', { name: 'Log out' }));
      expect(onClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('collapsing', () => {
    it('collapses from the trigger when uncontrolled and swaps the trigger name', async () => {
      const onCollapsedChange = vi.fn();
      render(<Example onCollapsedChange={onCollapsedChange} />);
      const trigger = screen.getByRole('button', { name: 'Collapse sidebar' });
      expect(trigger).toHaveClass('tk-sidebar-trigger', 'tk-button');
      expect(trigger).toHaveAttribute('data-size', 'small');
      expect(trigger).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByText('Logo')).toBeInTheDocument();
      expect(screen.getByText('Emre Arslan')).toBeInTheDocument();

      await userEvent.click(trigger);
      expect(onCollapsedChange).toHaveBeenCalledTimes(1);
      expect(onCollapsedChange).toHaveBeenCalledWith(true);
      expect(screen.getByRole('navigation')).toHaveAttribute('data-state', 'collapsed');
      expect(screen.getByRole('button', { name: 'Expand sidebar' })).toHaveAttribute('aria-expanded', 'false');
      expect(screen.getByText('Mark')).toBeInTheDocument();
      expect(screen.getByText('EA')).toBeInTheDocument();
      // The label stays in the DOM as the item's accessible name.
      expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument();
    });

    it('follows the controlled value', async () => {
      const Controlled = () => {
        const [collapsed, setCollapsed] = useState(true);
        return <Example collapsed={collapsed} onCollapsedChange={setCollapsed} />;
      };
      render(<Controlled />);
      expect(screen.getByRole('navigation')).toHaveAttribute('data-collapsed', '');
      await userEvent.click(screen.getByRole('button', { name: 'Expand sidebar' }));
      expect(screen.getByRole('navigation')).toHaveAttribute('data-state', 'expanded');
    });

    it('opens a submenu by expanding a collapsed sidebar', async () => {
      render(<Example defaultCollapsed />);
      expect(screen.queryByRole('link', { name: 'Profile' })).not.toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: 'Settings' }));
      expect(screen.getByRole('navigation')).toHaveAttribute('data-state', 'expanded');
      expect(screen.getByRole('button', { name: 'Settings' })).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByRole('link', { name: 'Profile' }).closest('.tk-sidebar-submenu-content')).toHaveAttribute('data-slot', 'root');
    });

    it('passes the submenu state to function children', async () => {
      render(
        <Sidebar>
          <Sidebar.Submenu>
            <Sidebar.SubmenuTrigger>{({ isOpen }) => (isOpen ? 'Hide settings' : 'Show settings')}</Sidebar.SubmenuTrigger>
            <Sidebar.SubmenuContent>
              <Sidebar.Item href="/profile">Profile</Sidebar.Item>
            </Sidebar.SubmenuContent>
          </Sidebar.Submenu>
        </Sidebar>,
      );
      await userEvent.click(screen.getByRole('button', { name: 'Show settings' }));
      expect(screen.getByRole('button', { name: 'Hide settings' })).toHaveAttribute('data-state', 'open');
    });
  });

  describe('trigger', () => {
    it('keeps a custom name, custom children and as', () => {
      render(
        <Sidebar>
          <Sidebar.Trigger aria-label="Toggle menu" />
          <Sidebar.Trigger>{({ collapsed }) => (collapsed ? 'Open' : 'Close')}</Sidebar.Trigger>
          <Sidebar.Trigger as="span" role="button" tabIndex={0}>
            Raw
          </Sidebar.Trigger>
        </Sidebar>,
      );
      expect(screen.getByRole('button', { name: 'Toggle menu' })).toHaveClass('tk-button');
      expect(screen.getByRole('button', { name: 'Close' })).not.toHaveAttribute('aria-label');
      const raw = screen.getByRole('button', { name: 'Raw' });
      expect(raw.tagName).toBe('SPAN');
      expect(raw).not.toHaveClass('tk-button');
      expect(raw).toHaveClass('tk-sidebar-trigger');
    });
  });

  describe('keyboard', () => {
    it('moves focus between items with the arrow keys', async () => {
      render(<Example />);
      screen.getByRole('link', { name: 'Home' }).focus();
      await userEvent.keyboard('{ArrowDown}');
      expect(screen.getByRole('button', { name: 'Settings' })).toHaveFocus();
      await userEvent.keyboard('{Home}');
      expect(screen.getByRole('link', { name: 'Home' })).toHaveFocus();
    });
  });

  describe('customization', () => {
    it('lands classNames and slotProps on the owner nodes', () => {
      const { container } = render(
        <Sidebar classNames={{ root: 'custom-root' }} slotProps={{ root: { id: 'menu' } }}>
          <Sidebar.Item
            href="/"
            startContent={<Icon />}
            endContent="1"
            classNames={{ root: 'custom-item', startContent: 'custom-start', label: 'custom-label', endContent: 'custom-end' }}
            slotProps={{ label: { title: 'label' } }}
          >
            Home
          </Sidebar.Item>
          <Sidebar.Submenu classNames={{ root: 'custom-submenu' }}>
            <Sidebar.SubmenuTrigger classNames={{ indicator: 'custom-indicator' }}>Settings</Sidebar.SubmenuTrigger>
          </Sidebar.Submenu>
        </Sidebar>,
      );
      expect(screen.getByRole('navigation')).toHaveClass('tk-sidebar', 'custom-root');
      expect(screen.getByRole('navigation')).toHaveAttribute('id', 'menu');
      expect(container.querySelector('.tk-sidebar-item')).toHaveClass('custom-item');
      expect(container.querySelector('.tk-sidebar-item-start-content')).toHaveClass('custom-start');
      expect(container.querySelector('.tk-sidebar-item-label')).toHaveClass('custom-label');
      expect(container.querySelector('.tk-sidebar-item-label')).toHaveAttribute('title', 'label');
      expect(container.querySelector('.tk-sidebar-item-end-content')).toHaveClass('custom-end');
      expect(container.querySelector('.tk-sidebar-submenu')).toHaveClass('custom-submenu');
      expect(container.querySelector('.tk-sidebar-submenu-trigger-indicator')).toHaveClass('custom-indicator');
    });

    it('applies provider defaultProps, labels and part classNames', () => {
      render(
        <TakeoffSparProvider
          components={{
            Sidebar: { defaultProps: { size: 'small', labels: { landmark: 'Main menu', collapse: 'Hide' } } },
            SidebarItem: { classNames: { root: 'theme-item' } },
            SidebarHeader: { defaultProps: { type: 'dark' } },
          }}
        >
          <Sidebar labels={{ expand: 'Show' }}>
            <Sidebar.Header>
              <Sidebar.Trigger />
            </Sidebar.Header>
            <Sidebar.Item href="/">Home</Sidebar.Item>
          </Sidebar>
        </TakeoffSparProvider>,
      );
      const nav = screen.getByRole('navigation', { name: 'Main menu' });
      expect(nav).toHaveAttribute('data-size', 'small');
      expect(nav.querySelector('.tk-sidebar-header')).toHaveAttribute('data-type', 'dark');
      expect(screen.getByRole('link', { name: 'Home' })).toHaveClass('theme-item');
      expect(screen.getByRole('button', { name: 'Hide' })).toBeInTheDocument();
    });

    it('keeps an explicit aria-label over labels.landmark', () => {
      render(<Sidebar aria-label="Primary" />);
      expect(screen.getByRole('navigation', { name: 'Primary' })).toBeInTheDocument();
    });

    it('throws when a part is used outside the root', () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      expect(() => render(<Sidebar.Item href="/">Home</Sidebar.Item>)).toThrow('Sidebar.Item must be used within SidebarProvider');
      expect(() => render(<Sidebar.Header />)).toThrow();
      expect(() => render(<Sidebar.Content />)).toThrow();
      vi.restoreAllMocks();
    });
  });

  describe('accessibility', () => {
    it('has no axe violations expanded, collapsed and with an open submenu', async () => {
      for (const props of [{}, { defaultCollapsed: true }]) {
        const { container, unmount } = render(<Example {...props} />);
        expect(await axe(container)).toHaveNoViolations();
        unmount();
      }
      const { container } = render(<Example />);
      await userEvent.click(screen.getByRole('button', { name: 'Settings' }));
      expect(await axe(container)).toHaveNoViolations();
    });
  });
});
