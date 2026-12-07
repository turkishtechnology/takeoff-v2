import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { axe } from 'vitest-axe';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { TakeoffSparProvider } from '../../provider';
import { render, screen } from '../../test-utils';
import { Dropdown } from '../dropdown';

import { Header, type HeaderProps } from './index';

const spyOnConsoleError = () => vi.spyOn(console, 'error');

const AppHeader = ({ children, ...props }: HeaderProps) => (
  <Header id="app" {...props}>
    <Header.Bar>
      <Header.MenuToggle />
      <Header.Brand as="a" href="#home">
        Brand
      </Header.Brand>
      <Header.Nav>
        <Header.NavLink href="#home" active startContent={<svg data-testid="start" />}>
          Home
        </Header.NavLink>
        <Header.NavLink href="#flights" endContent={<svg data-testid="end" />}>
          Flights
        </Header.NavLink>
      </Header.Nav>
      <Header.Actions>
        <Header.Action aria-label="Notifications, unread" indicator>
          <svg />
        </Header.Action>
      </Header.Actions>
    </Header.Bar>
    {children}
  </Header>
);

const getRoot = (container: HTMLElement) => container.querySelector('.tk-header') as HTMLElement;

describe('Header (compound)', () => {
  let consoleError: ReturnType<typeof spyOnConsoleError>;

  beforeEach(() => {
    consoleError = spyOnConsoleError();
  });

  afterEach(() => {
    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
    window.history.replaceState(null, '', window.location.pathname);
  });

  describe('rendering', () => {
    it('renders a banner landmark with the canonical anatomy', () => {
      const { container } = render(
        <AppHeader>
          <Header.TopBar data-testid="top" />
          <Header.SubBar data-testid="sub" />
        </AppHeader>,
      );

      const root = screen.getByRole('banner');
      expect(root).toHaveClass('tk-header');
      expect(root).toHaveAttribute('data-slot', 'root');
      expect(root).toHaveAttribute('id', 'app');
      expect(screen.getByTestId('top')).toHaveClass('tk-header-top-bar');
      expect(screen.getByTestId('sub')).toHaveClass('tk-header-sub-bar');

      for (const cls of ['tk-header-bar', 'tk-header-brand', 'tk-header-nav', 'tk-header-nav-link', 'tk-header-actions', 'tk-header-action', 'tk-header-menu-toggle']) {
        expect(container.querySelector(`.${cls}`)).toHaveAttribute('data-slot', 'root');
      }
      expect(container.querySelector('.tk-header-nav-link-label')).toHaveAttribute('data-slot', 'label');
      expect(container.querySelector('.tk-header-nav-link-content')).toHaveAttribute('data-slot', 'content');
      expect(container.querySelector('.tk-header-action-indicator')).toHaveAttribute('data-slot', 'indicator');
    });

    it('emits default data attributes', () => {
      const { container } = render(<AppHeader />);
      const root = getRoot(container);

      expect(root).toHaveAttribute('data-size', 'base');
      expect(root).toHaveAttribute('data-type', 'basic');
      expect(root).not.toHaveAttribute('data-sticky');
      expect(root).toHaveAttribute('data-state', 'closed');
      expect(screen.getByRole('navigation')).toHaveAttribute('data-variant', 'basic');
      const action = screen.getByRole('button', { name: 'Notifications, unread' });
      expect(action).toHaveAttribute('data-variant', 'primary');
      expect(action).not.toHaveAttribute('data-rounded');
    });

    it('emits size, type, sticky, nav variant and action variant / rounded', () => {
      const { container } = render(
        <Header size="large" type="distributed" sticky>
          <Header.Bar>
            <Header.Nav variant="pill">
              <Header.NavLink href="#home">Home</Header.NavLink>
            </Header.Nav>
            <Header.Action aria-label="Help" variant="info" rounded />
          </Header.Bar>
        </Header>,
      );
      const root = getRoot(container);

      expect(root).toHaveAttribute('data-size', 'large');
      expect(root).toHaveAttribute('data-type', 'distributed');
      expect(root).toHaveAttribute('data-sticky', '');
      expect(screen.getByRole('navigation')).toHaveAttribute('data-variant', 'pill');
      const action = screen.getByRole('button', { name: 'Help' });
      expect(action).toHaveAttribute('data-variant', 'info');
      expect(action).toHaveAttribute('data-rounded', '');
      // Visual props stay off the DOM.
      expect(root).not.toHaveAttribute('size');
      expect(root).not.toHaveAttribute('type');
      expect(root).not.toHaveAttribute('sticky');
      expect(action).not.toHaveAttribute('rounded');
      expect(action).not.toHaveAttribute('variant');
    });

    it('renders the nav link content slots only when given', () => {
      render(<AppHeader />);
      const home = screen.getByRole('link', { name: 'Home' });
      const flights = screen.getByRole('link', { name: 'Flights' });

      expect(home.querySelectorAll('.tk-header-nav-link-content')).toHaveLength(1);
      expect(home.firstElementChild).toContainElement(screen.getByTestId('start'));
      expect(home.firstElementChild).toHaveAttribute('aria-hidden', 'true');
      expect(flights.querySelectorAll('.tk-header-nav-link-content')).toHaveLength(1);
      expect(flights.lastElementChild).toContainElement(screen.getByTestId('end'));
    });

    it('renders the action indicator only when requested', () => {
      render(
        <Header>
          <Header.Action aria-label="Settings">
            <svg />
          </Header.Action>
        </Header>,
      );
      expect(screen.getByRole('button', { name: 'Settings' }).querySelector('.tk-header-action-indicator')).toBeNull();
    });

    it('renders the default menu icon and accepts custom toggle children', async () => {
      const user = userEvent.setup();
      const { rerender } = render(
        <Header>
          <Header.MenuToggle />
        </Header>,
      );
      expect(screen.getByRole('button', { name: 'Menu' }).querySelector('svg')).toHaveAttribute('aria-hidden', 'true');

      rerender(
        <Header>
          <Header.MenuToggle>{({ isOpen }) => (isOpen ? 'close' : 'open')}</Header.MenuToggle>
        </Header>,
      );
      const toggle = screen.getByRole('button', { name: 'Menu' });
      expect(toggle).toHaveTextContent('open');
      await user.click(toggle);
      expect(toggle).toHaveTextContent('close');
    });

    it('uses the default landmark and toggle names, overridable, with empty falling back', () => {
      const { rerender } = render(<AppHeader />);
      expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Menu' })).toBeInTheDocument();

      rerender(
        <Header>
          <Header.Nav aria-label="Primary" />
          <Header.MenuToggle aria-label="Navigation" />
        </Header>,
      );
      expect(screen.getByRole('navigation', { name: 'Primary' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Navigation' })).toBeInTheDocument();

      rerender(
        <Header>
          <Header.Nav aria-label="" />
          <Header.MenuToggle aria-label="" />
        </Header>,
      );
      expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Menu' })).toBeInTheDocument();
    });

    it('supports polymorphic rendering on every part', () => {
      const { container } = render(
        <Header as="div">
          <Header.TopBar as="section" aria-label="Utilities" />
          <Header.Bar as="section" aria-label="Main bar">
            <Header.Brand as="span">Brand</Header.Brand>
            <Header.Nav as="div">
              <Header.NavLink as="button" type="button">
                Home
              </Header.NavLink>
            </Header.Nav>
            <Header.Actions as="ul" />
            <Header.Action as="a" href="#help" aria-label="Help" />
            <Header.MenuToggle as="span" />
          </Header.Bar>
          <Header.SubBar as="section" aria-label="Sub bar" />
        </Header>,
      );
      expect(getRoot(container).tagName).toBe('DIV');
      expect(container.querySelector('.tk-header-top-bar')?.tagName).toBe('SECTION');
      expect(container.querySelector('.tk-header-sub-bar')?.tagName).toBe('SECTION');
      expect(container.querySelector('.tk-header-brand')?.tagName).toBe('SPAN');
      expect(container.querySelector('.tk-header-nav')?.tagName).toBe('DIV');
      expect(screen.getByRole('button', { name: 'Home' })).toHaveClass('tk-header-nav-link');
      expect(container.querySelector('.tk-header-actions')?.tagName).toBe('UL');
      expect(container.querySelector('.tk-header-action')?.tagName).toBe('A');
      expect(container.querySelector('.tk-header-menu-toggle')?.tagName).toBe('SPAN');
    });

    it('forwards refs to every part', () => {
      const refs = {
        root: createRef<HTMLElement>(),
        bar: createRef<HTMLDivElement>(),
        top: createRef<HTMLDivElement>(),
        sub: createRef<HTMLDivElement>(),
        brand: createRef<HTMLDivElement>(),
        nav: createRef<HTMLElement>(),
        link: createRef<HTMLAnchorElement>(),
        actions: createRef<HTMLDivElement>(),
        action: createRef<HTMLButtonElement>(),
        toggle: createRef<HTMLButtonElement>(),
      };
      render(
        <Header ref={refs.root}>
          <Header.TopBar ref={refs.top} />
          <Header.Bar ref={refs.bar}>
            <Header.Brand ref={refs.brand} />
            <Header.Nav ref={refs.nav}>
              <Header.NavLink ref={refs.link} href="#home">
                Home
              </Header.NavLink>
            </Header.Nav>
            <Header.Actions ref={refs.actions}>
              <Header.Action ref={refs.action} aria-label="Help" />
            </Header.Actions>
            <Header.MenuToggle ref={refs.toggle} />
          </Header.Bar>
          <Header.SubBar ref={refs.sub} />
        </Header>,
      );
      expect(refs.root.current).toHaveClass('tk-header');
      expect(refs.top.current).toHaveClass('tk-header-top-bar');
      expect(refs.bar.current).toHaveClass('tk-header-bar');
      expect(refs.sub.current).toHaveClass('tk-header-sub-bar');
      expect(refs.brand.current).toHaveClass('tk-header-brand');
      expect(refs.nav.current).toHaveClass('tk-header-nav');
      expect(refs.link.current).toHaveClass('tk-header-nav-link');
      expect(refs.actions.current).toHaveClass('tk-header-actions');
      expect(refs.action.current).toHaveClass('tk-header-action');
      expect(refs.toggle.current).toHaveClass('tk-header-menu-toggle');
    });
  });

  describe('navigation menu', () => {
    it('marks the active link with aria-current="page"', () => {
      render(<AppHeader />);
      expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
      expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('data-active', '');
      expect(screen.getByRole('link', { name: 'Flights' })).not.toHaveAttribute('aria-current');
    });

    it('toggles the menu uncontrolled and reports changes once each', async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(<AppHeader onOpenChange={onOpenChange} />);
      const toggle = screen.getByRole('button', { name: 'Menu' });

      expect(toggle).toHaveAttribute('aria-expanded', 'false');
      expect(toggle).toHaveAttribute('aria-controls', 'app-nav');
      expect(screen.getByRole('navigation')).toHaveAttribute('id', 'app-nav');

      await user.click(toggle);
      expect(onOpenChange).toHaveBeenCalledTimes(1);
      expect(onOpenChange).toHaveBeenLastCalledWith(true);
      expect(toggle).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByRole('banner')).toHaveAttribute('data-state', 'open');
      expect(screen.getByRole('navigation')).toHaveAttribute('data-state', 'open');

      await user.click(screen.getByRole('link', { name: 'Flights' }));
      expect(onOpenChange).toHaveBeenCalledTimes(2);
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
      expect(toggle).toHaveAttribute('aria-expanded', 'false');
    });

    it('follows controlled open and defaultOpen', () => {
      const { rerender } = render(<AppHeader defaultOpen />);
      expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'true');

      rerender(<AppHeader open={false} />);
      // `open` was undefined before, so the header switched to controlled.
      expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
    });

    it('closes on Escape and returns focus to the toggle', async () => {
      const user = userEvent.setup();
      render(<AppHeader defaultOpen />);
      screen.getByRole('link', { name: 'Home' }).focus();
      await user.keyboard('{Escape}');
      const toggle = screen.getByRole('button', { name: 'Menu' });
      expect(toggle).toHaveAttribute('aria-expanded', 'false');
      expect(toggle).toHaveFocus();
    });

    it('lets the toggle point at another element (e.g. a sidebar)', () => {
      render(
        <Header>
          <Header.MenuToggle aria-controls="sidebar" />
          <Header.Nav />
        </Header>,
      );
      expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-controls', 'sidebar');
    });

    it('composes as a Dropdown trigger, which drives its open state', async () => {
      const user = userEvent.setup();
      render(
        <Header>
          <Header.Actions>
            <Dropdown>
              <Dropdown.Trigger as={Header.Action} aria-label="Account" rounded>
                <svg />
              </Dropdown.Trigger>
              <Dropdown.Content>
                <Dropdown.Item>Sign out</Dropdown.Item>
              </Dropdown.Content>
            </Dropdown>
          </Header.Actions>
        </Header>,
      );
      const trigger = screen.getByRole('button', { name: 'Account' });
      expect(trigger).toHaveClass('tk-header-action');
      expect(trigger).toHaveAttribute('data-rounded', '');

      await user.click(trigger);
      expect(trigger).toHaveAttribute('aria-expanded', 'true');
      expect(trigger).toHaveAttribute('data-state', 'open');
      expect(await screen.findByRole('menuitem', { name: 'Sign out' })).toBeInTheDocument();
    });
  });

  describe('customization', () => {
    it('applies provider theme defaultProps, classes and slotProps to every part', () => {
      const { container } = render(
        <TakeoffSparProvider
          components={{
            Header: { defaultProps: { size: 'small', type: 'distributed' }, className: 'theme-root', slotProps: { root: { title: 'theme-title' } } },
            HeaderBar: { className: 'theme-bar' },
            HeaderTopBar: { className: 'theme-top' },
            HeaderSubBar: { className: 'theme-sub' },
            HeaderBrand: { className: 'theme-brand' },
            HeaderNav: { defaultProps: { variant: 'pill' }, className: 'theme-nav' },
            HeaderNavLink: { classNames: { label: 'theme-label', content: 'theme-content' } },
            HeaderActions: { className: 'theme-actions' },
            HeaderAction: { defaultProps: { variant: 'info' }, classNames: { indicator: 'theme-indicator' } },
            HeaderMenuToggle: { className: 'theme-toggle' },
          }}
        >
          <AppHeader>
            <Header.TopBar />
            <Header.SubBar />
          </AppHeader>
        </TakeoffSparProvider>,
      );
      const root = getRoot(container);

      expect(root).toHaveClass('tk-header', 'theme-root');
      expect(root).toHaveAttribute('data-size', 'small');
      expect(root).toHaveAttribute('data-type', 'distributed');
      expect(root).toHaveAttribute('title', 'theme-title');
      expect(container.querySelector('.tk-header-bar')).toHaveClass('theme-bar');
      expect(container.querySelector('.tk-header-top-bar')).toHaveClass('theme-top');
      expect(container.querySelector('.tk-header-sub-bar')).toHaveClass('theme-sub');
      expect(container.querySelector('.tk-header-brand')).toHaveClass('theme-brand');
      expect(container.querySelector('.tk-header-nav')).toHaveClass('theme-nav');
      expect(container.querySelector('.tk-header-nav')).toHaveAttribute('data-variant', 'pill');
      expect(container.querySelector('.tk-header-nav-link-label')).toHaveClass('theme-label');
      expect(container.querySelector('.tk-header-nav-link-content')).toHaveClass('theme-content');
      expect(container.querySelector('.tk-header-actions')).toHaveClass('theme-actions');
      expect(container.querySelector('.tk-header-action')).toHaveAttribute('data-variant', 'info');
      expect(container.querySelector('.tk-header-action-indicator')).toHaveClass('theme-indicator');
      expect(container.querySelector('.tk-header-menu-toggle')).toHaveClass('theme-toggle');
    });

    it('lets instance props, classes and slotProps win over theme layers', () => {
      const { container } = render(
        <TakeoffSparProvider components={{ Header: { defaultProps: { size: 'small' }, slotProps: { root: { title: 'theme-title' } } } }}>
          <AppHeader size="large" className="instance-root" slotProps={{ root: { title: 'instance-title' } }} />
        </TakeoffSparProvider>,
      );
      const root = getRoot(container);
      expect(root).toHaveAttribute('data-size', 'large');
      expect(root).toHaveClass('instance-root');
      expect(root).toHaveAttribute('title', 'instance-title');
    });

    it('lands classNames and slotProps on the inner slots of multi-slot parts', () => {
      render(
        <Header>
          <Header.Nav>
            <Header.NavLink
              href="#home"
              startContent={<svg />}
              classNames={{ root: 'link-root', content: 'link-content', label: 'link-label' }}
              slotProps={{ label: { title: 'label-title' }, content: { title: 'content-title' } }}
            >
              Home
            </Header.NavLink>
          </Header.Nav>
          <Header.Action aria-label="Alerts" indicator classNames={{ indicator: 'dot' }} slotProps={{ indicator: { title: 'dot-title' } }} />
        </Header>,
      );
      const link = screen.getByRole('link', { name: 'Home' });
      expect(link).toHaveClass('tk-header-nav-link', 'link-root');
      expect(link.querySelector('.tk-header-nav-link-label')).toHaveClass('link-label');
      expect(link.querySelector('.tk-header-nav-link-label')).toHaveAttribute('title', 'label-title');
      expect(link.querySelector('.tk-header-nav-link-content')).toHaveClass('link-content');
      expect(link.querySelector('.tk-header-nav-link-content')).toHaveAttribute('title', 'content-title');
      const dot = screen.getByRole('button', { name: 'Alerts' }).querySelector('.tk-header-action-indicator');
      expect(dot).toHaveClass('dot');
      expect(dot).toHaveAttribute('title', 'dot-title');
    });

    it('keeps the canonical data-* hooks above slotProps', () => {
      const { container } = render(<AppHeader slotProps={{ root: { 'data-size': 'bogus' } as Record<string, string> }} />);
      expect(getRoot(container)).toHaveAttribute('data-size', 'base');
    });
  });

  describe('accessibility', () => {
    it('has no a11y violations closed and open', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <AppHeader>
          <Header.SubBar>
            <Header.Nav aria-label="Section" variant="pill">
              <Header.NavLink href="#a" active>
                Overview
              </Header.NavLink>
            </Header.Nav>
          </Header.SubBar>
        </AppHeader>,
      );
      expect(await axe(container)).toHaveNoViolations();
      await user.click(screen.getByRole('button', { name: 'Menu' }));
      expect(await axe(container)).toHaveNoViolations();
    });
  });

  describe('context boundaries', () => {
    it.each([
      ['Header.Bar', () => <Header.Bar />],
      ['Header.TopBar', () => <Header.TopBar />],
      ['Header.SubBar', () => <Header.SubBar />],
      ['Header.Brand', () => <Header.Brand />],
      ['Header.Nav', () => <Header.Nav />],
      ['Header.NavLink', () => <Header.NavLink href="#home">Home</Header.NavLink>],
      ['Header.Actions', () => <Header.Actions />],
      ['Header.Action', () => <Header.Action aria-label="Help" />],
      ['Header.MenuToggle', () => <Header.MenuToggle />],
    ])('throws the Header safe-context error naming %s when it renders outside the root', (name, renderLoose) => {
      expect(() => render(renderLoose())).toThrow(`${name} must be used within HeaderProvider`);
    });
  });
});
