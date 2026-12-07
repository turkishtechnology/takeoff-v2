import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Anchor, AnchorLink, useAnchorContext, type AnchorProps } from '../index';

/**
 * jsdom has no layout. A fake scroll container lays the sections out at fixed
 * offsets: a section's viewport top is its offset minus `scrollTop`.
 */
const SECTIONS = { intro: 0, install: 400, usage: 800, api: 1200 } as const;
const VIEWPORT = 300;
const CONTENT = 1400;

let container: HTMLDivElement;

const setupLayout = () => {
  container = document.createElement('div');
  document.body.appendChild(container);
  Object.defineProperty(container, 'clientHeight', { configurable: true, value: VIEWPORT });
  Object.defineProperty(container, 'scrollHeight', { configurable: true, value: CONTENT });
  container.getBoundingClientRect = () => ({ top: 0 }) as DOMRect;
  container.scrollTo = vi.fn(((options: ScrollToOptions) => {
    container.scrollTop = options.top ?? 0;
  }) as typeof container.scrollTo);

  for (const [id, top] of Object.entries(SECTIONS)) {
    const section = document.createElement('section');
    section.id = id;
    section.getBoundingClientRect = () => ({ top: top - container.scrollTop }) as DOMRect;
    container.appendChild(section);
  }
};

const scrollContainer = (top: number) => {
  act(() => {
    container.scrollTop = top;
    fireEvent.scroll(container);
  });
};

const getContainer = () => container;

const renderAnchor = (props: Partial<AnchorProps> = {}) =>
  render(
    <Anchor aria-label="On this page" getContainer={getContainer} {...props}>
      <AnchorLink href="#intro">Intro</AnchorLink>
      <AnchorLink href="#install">Install</AnchorLink>
      <AnchorLink href="#usage">Usage</AnchorLink>
      <AnchorLink href="#api">API</AnchorLink>
    </Anchor>,
  );

const link = (name: string) => screen.getByRole('link', { name });

beforeEach(() => {
  setupLayout();
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => {
    callback(0);
    return 1;
  });
  window.history.replaceState(null, '', '/');
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  container.remove();
});

describe('Anchor', () => {
  it('renders a labelled navigation landmark', () => {
    renderAnchor();
    expect(screen.getByRole('navigation', { name: 'On this page' })).toBeInTheDocument();
  });

  it('supports the compound aliases and the as prop', () => {
    render(
      <Anchor.Root as="div" data-testid="root" getContainer={getContainer}>
        <Anchor.Link as="button" type="button" href="#intro">
          Intro
        </Anchor.Link>
      </Anchor.Root>,
    );
    expect(screen.getByTestId('root').tagName).toBe('DIV');
    expect(screen.getByRole('button', { name: 'Intro' })).toBeInTheDocument();
    expect(Anchor.Root).toBe(Anchor);
  });

  it('throws when a link is rendered outside an Anchor', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<AnchorLink href="#intro">Intro</AnchorLink>)).toThrow('Anchor components must be used within an Anchor');
  });

  describe('scroll spy', () => {
    it('marks the section at the top as current on mount', () => {
      renderAnchor();
      expect(link('Intro')).toHaveAttribute('aria-current', 'location');
      expect(link('Intro')).toHaveAttribute('data-active', '');
      expect(link('Install')).not.toHaveAttribute('aria-current');
      expect(link('Install')).not.toHaveAttribute('data-active');
    });

    it('follows the container as it scrolls, reporting each change once', () => {
      const onValueChange = vi.fn();
      renderAnchor({ onValueChange });
      expect(onValueChange).toHaveBeenLastCalledWith('#intro');

      scrollContainer(450);
      expect(link('Install')).toHaveAttribute('aria-current', 'location');
      expect(onValueChange).toHaveBeenLastCalledWith('#install');

      scrollContainer(500);
      expect(onValueChange).toHaveBeenCalledTimes(2);

      scrollContainer(820);
      expect(link('Usage')).toHaveAttribute('aria-current', 'location');
      expect(onValueChange).toHaveBeenLastCalledWith('#usage');
      expect(onValueChange).toHaveBeenCalledTimes(3);
    });

    it('activates a section within `bounds` px below the activation line', () => {
      renderAnchor({ bounds: 5 });
      scrollContainer(396);
      expect(link('Install')).toHaveAttribute('aria-current', 'location');
      scrollContainer(390);
      expect(link('Intro')).toHaveAttribute('aria-current', 'location');
    });

    it('moves the activation line down by `offset`', () => {
      renderAnchor({ offset: 100, bounds: 0 });
      scrollContainer(300);
      expect(link('Install')).toHaveAttribute('aria-current', 'location');
      scrollContainer(299);
      expect(link('Intro')).toHaveAttribute('aria-current', 'location');
    });

    it('reports no current section before the first one is reached', () => {
      const onValueChange = vi.fn();
      render(
        <Anchor getContainer={getContainer} onValueChange={onValueChange} defaultValue="#usage">
          <AnchorLink href="#install">Install</AnchorLink>
        </Anchor>,
      );
      expect(onValueChange).toHaveBeenLastCalledWith('');
      expect(link('Install')).not.toHaveAttribute('aria-current');
    });

    it('makes the last section current at the end of the container even when it cannot reach the line', () => {
      renderAnchor();
      scrollContainer(CONTENT - VIEWPORT);
      // `#api` sits 100px below the line but the container cannot scroll further.
      expect(link('API')).toHaveAttribute('aria-current', 'location');
    });

    it('ignores links whose section is missing and hrefs that are not fragments', () => {
      render(
        <Anchor getContainer={getContainer}>
          <AnchorLink href="#missing">Missing</AnchorLink>
          <AnchorLink href="/elsewhere">Elsewhere</AnchorLink>
          <AnchorLink href="#install">Install</AnchorLink>
        </Anchor>,
      );
      scrollContainer(450);
      expect(link('Install')).toHaveAttribute('aria-current', 'location');
      expect(link('Missing')).not.toHaveAttribute('aria-current');
      expect(link('Elsewhere')).not.toHaveAttribute('aria-current');
    });

    it('measures again when a link mounts', () => {
      const Toc = ({ showApi }: { showApi: boolean }) => (
        <Anchor getContainer={getContainer}>
          <AnchorLink href="#usage">Usage</AnchorLink>
          {showApi && <AnchorLink href="#api">API</AnchorLink>}
        </Anchor>
      );
      const { rerender } = render(<Toc showApi={false} />);
      scrollContainer(1250);
      expect(link('Usage')).toHaveAttribute('aria-current', 'location');
      rerender(<Toc showApi />);
      expect(link('API')).toHaveAttribute('aria-current', 'location');
    });

    it('spies on the window by default', () => {
      const install = document.getElementById('install') as HTMLElement;
      install.getBoundingClientRect = () => ({ top: -10 }) as DOMRect;
      render(
        <Anchor>
          <AnchorLink href="#install">Install</AnchorLink>
        </Anchor>,
      );
      expect(link('Install')).toHaveAttribute('aria-current', 'location');
    });

    it('stops listening on unmount', () => {
      const remove = vi.spyOn(container, 'removeEventListener');
      const { unmount } = renderAnchor();
      unmount();
      expect(remove).toHaveBeenCalledWith('scroll', expect.any(Function));
    });
  });

  describe('controlled value', () => {
    it('shows the controlled value and keeps reporting the spy', () => {
      const onValueChange = vi.fn();
      renderAnchor({ value: '#api', onValueChange });
      expect(link('API')).toHaveAttribute('aria-current', 'location');
      expect(link('Intro')).not.toHaveAttribute('aria-current');

      scrollContainer(450);
      expect(onValueChange).toHaveBeenLastCalledWith('#install');
      expect(link('API')).toHaveAttribute('aria-current', 'location');
    });

    it('follows a parent that stores the reported value', () => {
      const Controlled = () => {
        const [value, setValue] = useState('');
        return (
          <>
            <output>{value}</output>
            <Anchor getContainer={getContainer} value={value} onValueChange={setValue}>
              <AnchorLink href="#intro">Intro</AnchorLink>
              <AnchorLink href="#usage">Usage</AnchorLink>
            </Anchor>
          </>
        );
      };
      render(<Controlled />);
      scrollContainer(810);
      expect(screen.getByRole('status')).toHaveTextContent('#usage');
      expect(link('Usage')).toHaveAttribute('aria-current', 'location');
    });

    it('lets an explicit aria-current win', () => {
      render(
        <Anchor getContainer={getContainer}>
          <AnchorLink href="#intro" aria-current="true">
            Intro
          </AnchorLink>
        </Anchor>,
      );
      expect(link('Intro')).toHaveAttribute('aria-current', 'true');
    });
  });

  describe('link press', () => {
    it('scrolls the section to the activation line, makes it current, focuses it and pushes the hash', async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const push = vi.spyOn(window.history, 'pushState');
      renderAnchor({ onValueChange, offset: 64 });

      await user.click(link('Usage'));

      expect(container.scrollTo).toHaveBeenCalledWith({ top: 800 - 64, behavior: 'smooth' });
      expect(link('Usage')).toHaveAttribute('aria-current', 'location');
      expect(onValueChange).toHaveBeenLastCalledWith('#usage');
      expect(push).toHaveBeenCalledWith(null, '', '#usage');
      expect(window.location.hash).toBe('#usage');
      const section = document.getElementById('usage');
      expect(section).toHaveFocus();
      expect(section).toHaveAttribute('tabindex', '-1');
    });

    it('keeps the pressed section current until the scroll settles', () => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'setImmediate', 'clearImmediate', 'Date', 'performance'] });
      renderAnchor();

      fireEvent.click(link('API'));
      // A smooth scroll passes through the sections in between.
      scrollContainer(450);
      scrollContainer(820);
      expect(link('API')).toHaveAttribute('aria-current', 'location');

      act(() => {
        vi.advanceTimersByTime(200);
      });
      scrollContainer(450);
      expect(link('Install')).toHaveAttribute('aria-current', 'location');
    });

    it('replaces the hash or leaves it alone with `hashMode`', async () => {
      const user = userEvent.setup();
      const replace = vi.spyOn(window.history, 'replaceState');
      const push = vi.spyOn(window.history, 'pushState');
      const { unmount } = renderAnchor({ hashMode: 'replace' });
      await user.click(link('Install'));
      expect(replace).toHaveBeenCalledWith(null, '', '#install');
      expect(push).not.toHaveBeenCalled();
      unmount();

      replace.mockClear();
      renderAnchor({ hashMode: 'none' });
      await user.click(link('API'));
      expect(replace).not.toHaveBeenCalled();
      expect(push).not.toHaveBeenCalled();
    });

    it('scrolls without animation with `scrollBehavior="auto"` or when reduced motion is preferred', async () => {
      const user = userEvent.setup();
      const { unmount } = renderAnchor({ scrollBehavior: 'auto' });
      await user.click(link('Install'));
      expect(container.scrollTo).toHaveBeenLastCalledWith({ top: 400, behavior: 'auto' });
      unmount();

      Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        value: (query: string) => ({ matches: query.includes('reduce') }),
      });
      renderAnchor();
      await user.click(link('Usage'));
      expect(container.scrollTo).toHaveBeenLastCalledWith({ top: 800, behavior: 'auto' });
      // @ts-expect-error — reset the jsdom default (no matchMedia)
      delete window.matchMedia;
    });

    it('scrolls the window when it is the container', async () => {
      const user = userEvent.setup();
      const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
      Object.defineProperty(window, 'scrollY', { configurable: true, value: 100 });
      render(
        <Anchor>
          <AnchorLink href="#install">Install</AnchorLink>
        </Anchor>,
      );
      await user.click(link('Install'));
      expect(scrollTo).toHaveBeenCalledWith({ top: 400 - container.scrollTop + 100, behavior: 'smooth' });
      Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
    });

    it('keeps an existing tabindex on the section', async () => {
      const user = userEvent.setup();
      document.getElementById('install')?.setAttribute('tabindex', '0');
      renderAnchor();
      await user.click(link('Install'));
      expect(document.getElementById('install')).toHaveAttribute('tabindex', '0');
    });

    it('lets a consumer onClick cancel the scroll with preventDefault', async () => {
      const user = userEvent.setup();
      render(
        <Anchor getContainer={getContainer}>
          <AnchorLink href="#usage" onClick={event => event.preventDefault()}>
            Usage
          </AnchorLink>
        </Anchor>,
      );
      await user.click(link('Usage'));
      expect(container.scrollTo).not.toHaveBeenCalled();
    });

    it('leaves modified clicks, plain links and missing sections to the browser', () => {
      render(
        <Anchor getContainer={getContainer}>
          <AnchorLink href="#usage">Usage</AnchorLink>
          <AnchorLink href="/elsewhere">Elsewhere</AnchorLink>
          <AnchorLink href="#missing">Missing</AnchorLink>
        </Anchor>,
      );
      expect(fireEvent.click(link('Usage'), { metaKey: true })).toBe(true);
      expect(fireEvent.click(link('Usage'), { button: 1 })).toBe(true);
      expect(fireEvent.click(link('Elsewhere'))).toBe(true);
      expect(fireEvent.click(link('Missing'))).toBe(true);
      expect(container.scrollTo).not.toHaveBeenCalled();
    });

    it('exposes scrollTo through the context', () => {
      const Jump = () => {
        const { scrollTo } = useAnchorContext();
        return (
          <button type="button" onClick={() => scrollTo('#api')}>
            Jump
          </button>
        );
      };
      render(
        <Anchor getContainer={getContainer} hashMode="none">
          <AnchorLink href="#api">API</AnchorLink>
          <Jump />
        </Anchor>,
      );
      fireEvent.click(screen.getByRole('button', { name: 'Jump' }));
      expect(container.scrollTo).toHaveBeenCalledWith({ top: 1200, behavior: 'smooth' });
      expect(link('API')).toHaveAttribute('aria-current', 'location');
    });
  });

  describe('disabled link', () => {
    it('is inert: no href, aria-disabled, no scroll, never current', () => {
      render(
        <Anchor getContainer={getContainer} value="#install">
          <AnchorLink href="#install" disabled>
            Install
          </AnchorLink>
        </Anchor>,
      );
      const install = link('Install');
      expect(install).not.toHaveAttribute('href');
      expect(install).toHaveAttribute('aria-disabled', 'true');
      expect(install).toHaveAttribute('data-disabled', '');
      expect(install).not.toHaveAttribute('aria-current');
      expect(fireEvent.click(install)).toBe(false);
      expect(container.scrollTo).not.toHaveBeenCalled();
    });
  });
});
