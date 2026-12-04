import { useCallback, useEffect, useMemo, useRef, useState, type ElementType } from 'react';
import { useControlledState } from '@/hooks';
import { AnchorContext } from './hooks';
import type { AnchorContainer, AnchorContextValue, AnchorProps } from './types';
import { focusTarget, getAnchorTarget, getCurrentAnchor, prefersReducedMotion, scrollToTarget } from './utils';

/** Quiet period after the last scroll event before a link press releases the spy. */
const SCROLL_SETTLE_MS = 150;

const defaultGetContainer = (): AnchorContainer | null => (typeof window === 'undefined' ? null : window);

/**
 * In-page navigation (a table of contents). Renders a `<nav>` and tracks which
 * of its links' sections is current as the container scrolls (scroll spy).
 *
 * A link press scrolls its section to the activation line, makes it current
 * and holds it there until the scroll settles, so the spy does not flicker
 * through the sections in between.
 */
export const Anchor = <T extends ElementType = 'nav'>({
  as,
  value: controlledValue,
  defaultValue = '',
  onValueChange,
  offset = 0,
  bounds = 5,
  getContainer = defaultGetContainer,
  scrollBehavior = 'smooth',
  hashMode = 'push',
  children,
  ...props
}: AnchorProps<T>) => {
  const Component = as || 'nav';
  const [value = '', setValue] = useControlledState(controlledValue, defaultValue, onValueChange);
  const [links, setLinks] = useState<ReadonlyMap<string, number>>(() => new Map());

  // Latest value the anchor reported, so a scroll frame that lands on the same
  // section does not call `onValueChange` again (also while controlled).
  const reportedRef = useRef(value);
  // While a link press is scrolling, the pressed section stays current.
  const lockedRef = useRef(false);
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const latest = useRef({ setValue, getContainer, offset, bounds, scrollBehavior, hashMode, links });
  latest.current = { setValue, getContainer, offset, bounds, scrollBehavior, hashMode, links };

  const report = useCallback((next: string) => {
    if (next === reportedRef.current) return;
    reportedRef.current = next;
    latest.current.setValue(next);
  }, []);

  const spy = useCallback(() => {
    const { getContainer: resolve, offset: off, bounds: tolerance, links: registered } = latest.current;
    const container = resolve();
    if (!container || lockedRef.current) return;
    report(getCurrentAnchor(registered.keys(), container, off, tolerance));
  }, [report]);

  const release = useCallback(() => {
    clearTimeout(settleTimerRef.current);
    settleTimerRef.current = setTimeout(() => {
      lockedRef.current = false;
    }, SCROLL_SETTLE_MS);
  }, []);

  const registerLink = useCallback((href: string) => {
    setLinks(prev => {
      const next = new Map(prev);
      next.set(href, (prev.get(href) ?? 0) + 1);
      return next;
    });
  }, []);

  const unregisterLink = useCallback((href: string) => {
    setLinks(prev => {
      const count = prev.get(href);
      if (count === undefined) return prev;
      const next = new Map(prev);
      if (count > 1) next.set(href, count - 1);
      else next.delete(href);
      return next;
    });
  }, []);

  const scrollTo = useCallback(
    (href: string) => {
      const target = getAnchorTarget(href);
      const { getContainer: resolve, offset: off, scrollBehavior: behavior, hashMode: mode } = latest.current;
      const container = resolve();
      if (!target || !container) return false;

      lockedRef.current = true;
      release();
      report(href);
      scrollToTarget(container, target, off, behavior === 'smooth' && !prefersReducedMotion() ? 'smooth' : 'auto');
      focusTarget(target);

      if (mode !== 'none' && typeof window !== 'undefined' && window.location.hash !== href) {
        if (mode === 'replace') window.history.replaceState(window.history.state, '', href);
        else window.history.pushState(window.history.state, '', href);
      }
      return true;
    },
    [release, report],
  );

  // Spy on the container: every scroll (throttled to one measurement per
  // frame) and every resize re-measures. A scroll during a link press only
  // pushes the release back.
  useEffect(() => {
    const container = getContainer();
    if (!container) return undefined;

    let frame = 0;
    let pending = false;
    const onScroll = () => {
      if (lockedRef.current) {
        release();
        return;
      }
      if (pending) return;
      pending = true;
      frame = requestAnimationFrame(() => {
        pending = false;
        spy();
      });
    };

    container.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      container.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (pending) cancelAnimationFrame(frame);
    };
  }, [getContainer, release, spy]);

  // Measure once the links (or the activation line) change.
  useEffect(() => {
    spy();
  }, [links, offset, bounds, spy]);

  useEffect(() => () => clearTimeout(settleTimerRef.current), []);

  const contextValue = useMemo<AnchorContextValue>(() => ({ value, registerLink, unregisterLink, scrollTo }), [value, registerLink, unregisterLink, scrollTo]);

  return (
    <AnchorContext.Provider value={contextValue}>
      <Component {...props}>{children}</Component>
    </AnchorContext.Provider>
  );
};

Anchor.displayName = 'Anchor';
