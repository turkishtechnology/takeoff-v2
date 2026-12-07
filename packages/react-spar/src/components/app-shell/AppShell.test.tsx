import userEvent from '@testing-library/user-event';
import { act, createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { TakeoffSparProvider } from '../../provider';
import { render, screen } from '../../test-utils';
import { Header } from '../header';
import { Sidebar } from '../sidebar';

import { NARROW_QUERY } from './defaults';
import { AppShell, type AppShellProps } from './index';

// jsdom has no matchMedia: this stands in for the viewport, narrow or wide.
const mockViewport = (narrow: boolean) => {
  let matches = narrow;
  const listeners = new Set<() => void>();
  window.matchMedia = vi.fn((media: string) => ({
    get matches() {
      return media === NARROW_QUERY && matches;
    },
    media,
    addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
  })) as unknown as typeof window.matchMedia;
  return {
    resize(next: boolean) {
      matches = next;
      act(() => listeners.forEach(listener => listener()));
    },
  };
};

// jsdom has no ResizeObserver: this one records its callbacks so a test can
// report a size change.
const observers: { callback: ResizeObserverCallback; disconnect: ReturnType<typeof vi.fn> }[] = [];
class MockResizeObserver {
  disconnect = vi.fn();
  constructor(callback: ResizeObserverCallback) {
    observers.push({ callback, disconnect: this.disconnect });
  }
  observe() {}
  unobserve() {}
}

const Shell = ({ children, ...props }: AppShellProps) => (
  <AppShell {...props}>
    <AppShell.Header>
      <Header>
        <Header.Bar>
          <AppShell.SidebarTrigger />
          <Header.Brand>Brand</Header.Brand>
        </Header.Bar>
      </Header>
    </AppShell.Header>
    <AppShell.Sidebar>
      <Sidebar>
        <Sidebar.Content>
          <Sidebar.Item href="#home" current>
            Home
          </Sidebar.Item>
          <Sidebar.Item as="button" type="button">
            Settings
          </Sidebar.Item>
        </Sidebar.Content>
      </Sidebar>
    </AppShell.Sidebar>
    <AppShell.Main>{children ?? <h1>Dashboard</h1>}</AppShell.Main>
  </AppShell>
);

const getRoot = (container: HTMLElement) => container.querySelector('.tk-app-shell') as HTMLElement;

describe('AppShell', () => {
  const originalMatchMedia = window.matchMedia;
  const originalResizeObserver = globalThis.ResizeObserver;

  beforeEach(() => {
    observers.length = 0;
    globalThis.ResizeObserver = MockResizeObserver as unknown as typeof ResizeObserver;
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    globalThis.ResizeObserver = originalResizeObserver;
  });

  describe('layout', () => {
    it('renders the grid root, its areas and the main landmark', () => {
      const { container } = render(<Shell />);
      const root = getRoot(container);

      expect(root.tagName).toBe('DIV');
      expect(root).toHaveAttribute('data-layout', 'header');
      expect(root.querySelector('.tk-app-shell-header')).toContainElement(screen.getByRole('banner'));
      expect(root.querySelector('.tk-app-shell-sidebar')).toContainElement(screen.getByRole('navigation', { name: 'Sidebar' }));
      const main = screen.getByRole('main');
      expect(main).toHaveClass('tk-app-shell-main');
      expect(main).toHaveAttribute('tabindex', '-1');
      expect(main).toContainElement(screen.getByRole('heading', { name: 'Dashboard' }));
    });

    it('emits the sidebar layout and passes native attributes and `as` through', () => {
      const { container } = render(
        <AppShell layout="sidebar" as="section" aria-label="App" className="mine">
          <AppShell.Main />
        </AppShell>,
      );
      const root = getRoot(container);

      expect(root.tagName).toBe('SECTION');
      expect(root).toHaveAttribute('data-layout', 'sidebar');
      expect(root).toHaveAttribute('aria-label', 'App');
      expect(root).toHaveClass('tk-app-shell', 'mine');
    });

    it('works without matchMedia (server-like environments) as the wide grid', () => {
      // @ts-expect-error — removing the API jsdom does not have anyway
      delete window.matchMedia;
      const { unmount } = render(<Shell />);

      expect(screen.getByRole('navigation', { name: 'Sidebar' })).toBeInTheDocument();
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(unmount).not.toThrow();
    });
  });

  it('server-renders the wide grid, even when the client viewport is narrow', () => {
    mockViewport(true);
    const html = renderToString(<Shell />);

    expect(html).toContain('tk-app-shell-sidebar');
    expect(html).toContain('tk-sidebar');
    expect(html).not.toContain('role="dialog"');
  });

  describe('skip link', () => {
    it('links to the generated main id', () => {
      render(<Shell />);
      const link = screen.getByRole('link', { name: 'Skip to main content' });

      expect(link).toHaveClass('tk-app-shell-skip-link');
      expect(link.getAttribute('href')).toBe(`#${screen.getByRole('main').id}`);
      expect(screen.getByRole('main').id).not.toBe('');
    });

    it('follows an id given to AppShell.Main', () => {
      render(
        <AppShell>
          <AppShell.Main id="content" />
        </AppShell>,
      );

      expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveAttribute('href', '#content');
      expect(screen.getByRole('main')).toHaveAttribute('id', 'content');
    });

    it('is not rendered without AppShell.Main, and goes when it unmounts', () => {
      const { rerender } = render(
        <AppShell>
          <AppShell.Main />
        </AppShell>,
      );
      expect(screen.getByRole('link')).toBeInTheDocument();

      rerender(<AppShell />);
      expect(screen.queryByRole('link')).not.toBeInTheDocument();
    });
  });

  describe('header height', () => {
    it('publishes the measured header height on the root and clears it on unmount', () => {
      const Frame = ({ withHeader }: { withHeader: boolean }) => (
        <AppShell style={{ color: 'red' }}>
          {withHeader && <AppShell.Header>Header</AppShell.Header>}
          <AppShell.Main />
        </AppShell>
      );
      const { container, rerender } = render(<Frame withHeader />);
      const root = getRoot(container);
      const header = root.querySelector('.tk-app-shell-header') as HTMLElement;
      vi.spyOn(header, 'offsetHeight', 'get').mockReturnValue(72);

      act(() => observers[0]!.callback([], {} as ResizeObserver));
      expect(root.style.getPropertyValue('--tk-app-shell-header-height')).toBe('72px');
      expect(root.style.color).toBe('red');

      rerender(<Frame withHeader={false} />);
      expect(observers[0]!.disconnect).toHaveBeenCalled();
      expect(root.style.getPropertyValue('--tk-app-shell-header-height')).toBe('');
    });

    it('skips measuring where ResizeObserver is missing', () => {
      // @ts-expect-error — simulating an environment without the API
      delete globalThis.ResizeObserver;
      const { container } = render(<Shell />);

      expect(getRoot(container).style.getPropertyValue('--tk-app-shell-header-height')).toBe('');
    });

    it('forwards object and function refs on the header area', () => {
      const objectRef = createRef<HTMLDivElement>();
      const functionRef = vi.fn();
      render(
        <AppShell>
          <AppShell.Header ref={objectRef} />
          <AppShell.Header ref={functionRef} />
        </AppShell>,
      );

      expect(objectRef.current).toHaveClass('tk-app-shell-header');
      expect(functionRef).toHaveBeenCalledWith(expect.any(HTMLDivElement));
    });
  });

  describe('wide viewport', () => {
    it('keeps the sidebar in the grid and opens no drawer', async () => {
      mockViewport(false);
      const user = userEvent.setup();
      render(<Shell />);
      const trigger = screen.getByRole('button', { name: 'Open navigation' });

      expect(trigger).toHaveClass('tk-app-shell-sidebar-trigger');
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await user.click(trigger);

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(screen.getByRole('navigation', { name: 'Sidebar' })).toBeInTheDocument();
    });
  });

  describe('narrow viewport', () => {
    it('moves the sidebar into a drawer that the trigger opens', async () => {
      mockViewport(true);
      const user = userEvent.setup();
      const onSidebarOpenChange = vi.fn();
      const { container } = render(<Shell onSidebarOpenChange={onSidebarOpenChange} />);
      const area = getRoot(container).querySelector('.tk-app-shell-sidebar') as HTMLElement;

      // The area stays in the grid markup but the sidebar lives in the drawer.
      expect(area).toBeInTheDocument();
      expect(area).not.toContainElement(container.querySelector('.tk-sidebar'));

      await user.click(screen.getByRole('button', { name: 'Open navigation' }));
      expect(onSidebarOpenChange).toHaveBeenLastCalledWith(true);

      const drawer = screen.getByRole('dialog', { name: 'Navigation' });
      expect(drawer).toHaveClass('tk-drawer-panel', 'tk-app-shell-drawer');
      expect(drawer).toHaveAttribute('data-placement', 'left');
      expect(drawer).toContainElement(screen.getByRole('navigation', { name: 'Sidebar' }));
      expect(document.querySelector('.tk-app-shell-overlay')).toHaveClass('tk-drawer-overlay');
      expect(screen.getByRole('button', { name: 'Open navigation', hidden: true })).toHaveAttribute('aria-expanded', 'true');
    });

    it('closes the drawer on Escape', async () => {
      mockViewport(true);
      const user = userEvent.setup();
      const onSidebarOpenChange = vi.fn();
      render(<Shell defaultSidebarOpen onSidebarOpenChange={onSidebarOpenChange} />);

      expect(screen.getByRole('dialog', { name: 'Navigation' })).toHaveAttribute('data-state', 'open');
      await user.keyboard('{Escape}');

      expect(onSidebarOpenChange).toHaveBeenLastCalledWith(false);
      // The Drawer keeps a closed panel mounted for its exit transition.
      expect(screen.getByRole('dialog', { name: 'Navigation', hidden: true })).toHaveAttribute('data-state', 'closed');
    });

    it('closes the drawer when a link inside it is followed, not for other presses', async () => {
      mockViewport(true);
      const user = userEvent.setup();
      const onSidebarOpenChange = vi.fn();
      render(<Shell defaultSidebarOpen onSidebarOpenChange={onSidebarOpenChange} />);

      await user.click(screen.getByRole('button', { name: 'Settings' }));
      expect(onSidebarOpenChange).not.toHaveBeenCalled();

      await user.click(screen.getByRole('link', { name: 'Home' }));
      expect(onSidebarOpenChange).toHaveBeenCalledExactlyOnceWith(false);
    });

    it('also closes for a link that prevents the native navigation (client-side routers)', async () => {
      mockViewport(true);
      const user = userEvent.setup();
      const onSidebarOpenChange = vi.fn();
      render(
        <AppShell defaultSidebarOpen onSidebarOpenChange={onSidebarOpenChange}>
          <AppShell.Sidebar>
            <a href="#home" onClick={event => event.preventDefault()}>
              Home
            </a>
          </AppShell.Sidebar>
        </AppShell>,
      );

      await user.click(screen.getByRole('link', { name: 'Home' }));
      expect(onSidebarOpenChange).toHaveBeenCalledExactlyOnceWith(false);
    });

    it('follows a controlled `sidebarOpen`', () => {
      mockViewport(true);
      const { rerender } = render(<Shell sidebarOpen={false} />);
      expect(screen.getByRole('dialog', { name: 'Navigation', hidden: true })).toHaveAttribute('data-state', 'closed');

      rerender(<Shell sidebarOpen />);
      expect(screen.getByRole('dialog', { name: 'Navigation' })).toHaveAttribute('data-state', 'open');
    });

    it('closes an open drawer once the viewport is wide again', () => {
      const viewport = mockViewport(true);
      const onSidebarOpenChange = vi.fn();
      render(<Shell defaultSidebarOpen onSidebarOpenChange={onSidebarOpenChange} />);
      expect(screen.getByRole('dialog')).toBeInTheDocument();

      viewport.resize(false);

      expect(onSidebarOpenChange).toHaveBeenCalledExactlyOnceWith(false);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(screen.getByRole('navigation', { name: 'Sidebar' })).toBeInTheDocument();
    });

    it('applies classNames and slotProps to the overlay and drawer slots', () => {
      mockViewport(true);
      render(
        <AppShell defaultSidebarOpen>
          <AppShell.Sidebar classNames={{ overlay: 'my-overlay', drawer: 'my-drawer' }} slotProps={{ drawer: { 'data-testid': 'drawer' } as Record<string, string> }}>
            Menu
          </AppShell.Sidebar>
        </AppShell>,
      );

      expect(screen.getByTestId('drawer')).toHaveClass('tk-app-shell-drawer', 'my-drawer');
      expect(document.querySelector('.tk-app-shell-overlay')).toHaveClass('my-overlay');
    });
  });

  describe('labels', () => {
    it('merges provider and instance labels per key', async () => {
      mockViewport(true);
      const user = userEvent.setup();
      render(
        <TakeoffSparProvider components={{ AppShell: { defaultProps: { labels: { skipToContent: 'Skip', navigation: 'Menu' } } } }}>
          <Shell labels={{ openNavigation: 'Show menu' }} />
        </TakeoffSparProvider>,
      );

      expect(screen.getByRole('link', { name: 'Skip' })).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Show menu' }));
      expect(screen.getByRole('dialog', { name: 'Menu' })).toBeInTheDocument();
    });

    it('falls back to the default trigger name for an empty aria-label, and takes custom content', () => {
      render(
        <AppShell>
          <AppShell.SidebarTrigger aria-label="" />
          <AppShell.SidebarTrigger aria-label="Browse">{({ isOpen }) => (isOpen ? 'Close' : 'Open')}</AppShell.SidebarTrigger>
        </AppShell>,
      );

      expect(screen.getByRole('button', { name: 'Open navigation' }).querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
      expect(screen.getByRole('button', { name: 'Browse' })).toHaveTextContent('Open');
    });

    it('applies provider classNames to the skip link slot', () => {
      render(
        <TakeoffSparProvider components={{ AppShell: { classNames: { skipLink: 'theme-skip' } } }}>
          <AppShell classNames={{ skipLink: 'my-skip' }}>
            <AppShell.Main />
          </AppShell>
        </TakeoffSparProvider>,
      );

      expect(screen.getByRole('link')).toHaveClass('tk-app-shell-skip-link', 'theme-skip', 'my-skip');
    });
  });

  describe('accessibility', () => {
    it('has no axe violations, wide or with the drawer open', async () => {
      const { container, unmount } = render(<Shell />);
      expect(await axe(container)).toHaveNoViolations();
      unmount();

      mockViewport(true);
      render(<Shell defaultSidebarOpen />);
      expect(await axe(document.body)).toHaveNoViolations();
    });
  });

  describe('context boundaries', () => {
    it.each([
      ['AppShell.Header', () => <AppShell.Header />],
      ['AppShell.Sidebar', () => <AppShell.Sidebar />],
      ['AppShell.Main', () => <AppShell.Main />],
      ['AppShell.SidebarTrigger', () => <AppShell.SidebarTrigger />],
    ])('throws the AppShell safe-context error naming %s when it renders outside the root', (name, renderLoose) => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      expect(() => render(renderLoose())).toThrow(`${name} must be used within AppShellProvider`);
    });
  });
});
