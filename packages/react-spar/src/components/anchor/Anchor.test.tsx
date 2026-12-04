import { act, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { axe } from 'vitest-axe';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { TakeoffSparProvider } from '../../provider';
import { render, screen } from '../../test-utils';

import { Anchor, type AnchorProps } from './index';

// jsdom has no layout: a fake scroll container lays the sections out at fixed
// offsets (a section's viewport top is its offset minus `scrollTop`).
const SECTIONS = { intro: 0, install: 400, props: 600, usage: 800 } as const;
let container: HTMLDivElement;

const setupLayout = () => {
  container = document.createElement('div');
  document.body.appendChild(container);
  Object.defineProperty(container, 'clientHeight', { configurable: true, value: 300 });
  Object.defineProperty(container, 'scrollHeight', { configurable: true, value: 1400 });
  container.getBoundingClientRect = () => ({ top: 0 }) as DOMRect;
  container.scrollTo = vi.fn((options: ScrollToOptions) => {
    container.scrollTop = options.top ?? 0;
  }) as unknown as typeof container.scrollTo;
  for (const [id, top] of Object.entries(SECTIONS)) {
    const section = document.createElement('section');
    section.id = id;
    section.getBoundingClientRect = () => ({ top: top - container.scrollTop }) as DOMRect;
    container.appendChild(section);
  }
};

const getContainer = () => container;

const scrollContainer = (top: number) => {
  act(() => {
    container.scrollTop = top;
    fireEvent.scroll(container);
  });
};

const Toc = (props: Partial<AnchorProps>) => (
  <Anchor getContainer={getContainer} {...props}>
    <Anchor.Link href="#intro" startContent={<svg data-testid="start" />} endContent={<span data-testid="end">3</span>}>
      Intro
    </Anchor.Link>
    <Anchor.Link href="#install">Install</Anchor.Link>
    <Anchor.Group data-testid="group">
      <Anchor.Link href="#props">Props</Anchor.Link>
    </Anchor.Group>
    <Anchor.Link href="#usage" disabled>
      Usage
    </Anchor.Link>
  </Anchor>
);

const link = (name: string) => screen.getByRole('link', { name });
const getRoot = (container: HTMLElement) => container.querySelector('.tk-anchor') as HTMLElement;

describe('Anchor (compound)', () => {
  let consoleError: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    setupLayout();
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => {
      callback(0);
      return 1;
    });
    consoleError = vi.spyOn(console, 'error');
  });

  afterEach(() => {
    expect(consoleError).not.toHaveBeenCalled();
    vi.restoreAllMocks();
    container.remove();
    window.history.replaceState(null, '', window.location.pathname);
  });

  describe('rendering', () => {
    it('renders a navigation landmark with the canonical anatomy', () => {
      const { container: host } = render(<Toc />);

      const root = screen.getByRole('navigation', { name: 'On this page' });
      expect(root).toHaveClass('tk-anchor');
      expect(root).toHaveAttribute('data-slot', 'root');

      const list = host.querySelector('.tk-anchor-list') as HTMLElement;
      expect(list.tagName).toBe('UL');
      expect(list).toHaveAttribute('data-slot', 'list');
      expect(list.parentElement).toBe(root);

      const intro = link('Intro');
      expect(intro).toHaveClass('tk-anchor-link');
      expect(intro).toHaveAttribute('data-slot', 'root');
      expect(intro).toHaveAttribute('href', '#intro');
      expect(intro.parentElement).toHaveClass('tk-anchor-item');
      expect(intro.parentElement).toHaveAttribute('data-slot', 'item');
      expect(intro.parentElement?.tagName).toBe('LI');
      expect(host.querySelector('.tk-anchor-link-label')).toHaveAttribute('data-slot', 'label');
      expect(host.querySelectorAll('.tk-anchor-link-content')).toHaveLength(2);

      const group = screen.getByTestId('group');
      expect(group.tagName).toBe('UL');
      expect(group).toHaveClass('tk-anchor-group');
      expect(group).toHaveAttribute('data-slot', 'root');
      expect(group.parentElement).toHaveClass('tk-anchor-item');
      expect(group.parentElement?.parentElement).toBe(list);
      expect(screen.getAllByRole('listitem')).toHaveLength(5);
    });

    it('emits default data attributes', () => {
      const { container: host } = render(<Toc />);
      const root = getRoot(host);
      expect(root).toHaveAttribute('data-size', 'base');
      expect(root).toHaveAttribute('data-placement', 'start');
    });

    it('emits size and placement', () => {
      const { container: host } = render(<Toc size="large" placement="end" />);
      expect(getRoot(host)).toHaveAttribute('data-size', 'large');
      expect(getRoot(host)).toHaveAttribute('data-placement', 'end');
    });

    it('hides start and end content from assistive technology and skips empty content', () => {
      const { unmount } = render(
        <Anchor getContainer={getContainer}>
          <Anchor.Link href="#intro" startContent={null} endContent={false}>
            Intro
          </Anchor.Link>
        </Anchor>,
      );
      expect(link('Intro').querySelector('.tk-anchor-link-content')).toBeNull();
      unmount();
      render(<Toc />);
      expect(screen.getByTestId('start').parentElement).toHaveAttribute('aria-hidden', 'true');
      expect(screen.getByTestId('end').parentElement).toHaveAttribute('aria-hidden', 'true');
      expect(link('Intro')).toHaveAccessibleName('Intro');
    });

    it('publishes the nesting level of each group', () => {
      render(
        <Anchor getContainer={getContainer}>
          <Anchor.Group data-testid="one" style={{ color: 'red', ['--tk-anchor-depth' as string]: 9 }}>
            <Anchor.Group data-testid="two">
              <Anchor.Link href="#props">Props</Anchor.Link>
            </Anchor.Group>
          </Anchor.Group>
        </Anchor>,
      );
      const one = screen.getByTestId('one');
      expect(one.style.getPropertyValue('--tk-anchor-depth')).toBe('1');
      expect(one.style.color).toBe('red');
      expect(screen.getByTestId('two').style.getPropertyValue('--tk-anchor-depth')).toBe('2');
    });

    it('supports the as prop on every part', () => {
      render(
        <Anchor as="div" data-testid="root" getContainer={getContainer}>
          <Anchor.Link as="button" type="button" href="#intro">
            Intro
          </Anchor.Link>
          <Anchor.Group as="ol" data-testid="group" />
        </Anchor>,
      );
      expect(screen.getByTestId('root').tagName).toBe('DIV');
      expect(screen.getByRole('button', { name: 'Intro' })).toHaveClass('tk-anchor-link');
      expect(screen.getByTestId('group').tagName).toBe('OL');
    });

    it('forwards refs', () => {
      const rootRef = createRef<HTMLElement>();
      const linkRef = createRef<HTMLAnchorElement>();
      const groupRef = createRef<HTMLUListElement>();
      render(
        <Anchor ref={rootRef} getContainer={getContainer}>
          <Anchor.Link ref={linkRef} href="#intro">
            Intro
          </Anchor.Link>
          <Anchor.Group ref={groupRef} />
        </Anchor>,
      );
      expect(rootRef.current).toHaveClass('tk-anchor');
      expect(linkRef.current).toHaveClass('tk-anchor-link');
      expect(groupRef.current).toHaveClass('tk-anchor-group');
    });
  });

  describe('labels', () => {
    it('names the landmark with aria-label and falls back on an empty one', () => {
      const { unmount } = render(<Toc aria-label="Contents" />);
      expect(screen.getByRole('navigation', { name: 'Contents' })).toBeInTheDocument();
      unmount();
      render(<Toc aria-label="" />);
      expect(screen.getByRole('navigation', { name: 'On this page' })).toBeInTheDocument();
    });
  });

  describe('behavior (Spar)', () => {
    it('marks the section scrolled to as current and reports it', () => {
      const onValueChange = vi.fn();
      render(<Toc onValueChange={onValueChange} />);
      expect(link('Intro')).toHaveAttribute('aria-current', 'location');
      expect(link('Intro')).toHaveAttribute('data-active', '');

      scrollContainer(610);
      expect(link('Props')).toHaveAttribute('aria-current', 'location');
      expect(link('Intro')).not.toHaveAttribute('aria-current');
      expect(onValueChange).toHaveBeenLastCalledWith('#props');
      expect(onValueChange).toHaveBeenCalledTimes(2);
    });

    it('honours a controlled value and the activation offset', () => {
      const onValueChange = vi.fn();
      render(<Toc value="#install" offset={100} bounds={0} onValueChange={onValueChange} />);
      expect(link('Install')).toHaveAttribute('aria-current', 'location');

      scrollContainer(500);
      expect(onValueChange).toHaveBeenLastCalledWith('#props');
      expect(link('Install')).toHaveAttribute('aria-current', 'location');
    });

    it('scrolls to a section on press and writes the hash', async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Toc onValueChange={onValueChange} offset={64} hashMode="replace" scrollBehavior="auto" />);

      await user.click(link('Props'));
      expect(container.scrollTo).toHaveBeenCalledWith({ top: 600 - 64, behavior: 'auto' });
      expect(link('Props')).toHaveAttribute('aria-current', 'location');
      expect(onValueChange).toHaveBeenLastCalledWith('#props');
      expect(window.location.hash).toBe('#props');
    });

    it('keeps a disabled link inert', async () => {
      const user = userEvent.setup();
      render(<Toc />);
      const usage = link('Usage');
      expect(usage).not.toHaveAttribute('href');
      expect(usage).toHaveAttribute('aria-disabled', 'true');
      expect(usage).toHaveAttribute('data-disabled', '');
      await user.click(usage);
      expect(container.scrollTo).not.toHaveBeenCalled();
    });
  });

  describe('customization', () => {
    it('merges classNames and slotProps onto the right owner node', () => {
      const { container: host } = render(
        <Anchor getContainer={getContainer} className="mine" classNames={{ list: 'my-list' }} slotProps={{ list: { 'data-testid': 'list' } as never }}>
          <Anchor.Link
            href="#intro"
            startContent={<svg />}
            classNames={{ root: 'my-link', item: 'my-item', content: 'my-content', label: 'my-label' }}
            slotProps={{ item: { 'data-testid': 'item' } as never }}
          >
            Intro
          </Anchor.Link>
          <Anchor.Group classNames={{ root: 'my-group', item: 'my-group-item' }} slotProps={{ root: { 'data-testid': 'group' } as never }} />
        </Anchor>,
      );
      expect(getRoot(host)).toHaveClass('tk-anchor', 'mine');
      expect(screen.getByTestId('list')).toHaveClass('tk-anchor-list', 'my-list');
      expect(link('Intro')).toHaveClass('tk-anchor-link', 'my-link');
      expect(screen.getByTestId('item')).toHaveClass('tk-anchor-item', 'my-item');
      expect(host.querySelector('.tk-anchor-link-content')).toHaveClass('my-content');
      expect(host.querySelector('.tk-anchor-link-label')).toHaveClass('my-label');
      expect(screen.getByTestId('group')).toHaveClass('tk-anchor-group', 'my-group');
      expect(screen.getByTestId('group').parentElement).toHaveClass('tk-anchor-item', 'my-group-item');
    });

    it('applies provider theme defaults, classNames and slotProps', () => {
      const { container: host } = render(
        <TakeoffSparProvider
          components={{
            Anchor: { defaultProps: { size: 'small', placement: 'end' }, classNames: { list: 'theme-list' } },
            AnchorLink: { classNames: { root: 'theme-link' } },
            AnchorGroup: { slotProps: { root: { 'data-theme': 'group' } as never } },
          }}
        >
          <Toc />
        </TakeoffSparProvider>,
      );
      expect(getRoot(host)).toHaveAttribute('data-size', 'small');
      expect(getRoot(host)).toHaveAttribute('data-placement', 'end');
      expect(host.querySelector('.tk-anchor-list')).toHaveClass('theme-list');
      expect(link('Install')).toHaveClass('theme-link');
      expect(screen.getByTestId('group')).toHaveAttribute('data-theme', 'group');
    });
  });

  describe('context boundary', () => {
    it('throws when parts render outside Anchor', () => {
      consoleError.mockImplementation(() => undefined);
      expect(() => render(<Anchor.Link href="#intro">Intro</Anchor.Link>)).toThrow('Anchor.Link must be used within AnchorProvider');
      expect(() => render(<Anchor.Group />)).toThrow('Anchor.Group must be used within AnchorProvider');
      consoleError.mockClear();
    });
  });

  describe('accessibility', () => {
    it('has no a11y violations', async () => {
      const { container: host } = render(<Toc />);
      expect(await axe(host)).toHaveNoViolations();
    });

    it('has no a11y violations at the end placement', async () => {
      const { container: host } = render(<Toc placement="end" size="large" />);
      expect(await axe(host)).toHaveNoViolations();
    });
  });
});
