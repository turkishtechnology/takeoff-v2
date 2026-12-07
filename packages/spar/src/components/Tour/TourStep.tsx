import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { TourStepContext, useTourContext } from './hooks';
import type { TourStepContextValue, TourStepProps, TourTarget } from './types';

const DEFAULT_SCROLL: ScrollIntoViewOptions = { behavior: 'smooth', block: 'center', inline: 'nearest' };

/**
 * Resolve a step target to an element. Selectors and functions that find
 * nothing resolve to `null`, which centers the step.
 */
export const resolveTourTarget = (target: TourTarget | undefined): Element | null => {
  if (target == null) return null;
  if (typeof target === 'string') {
    return typeof document === 'undefined' ? null : document.querySelector(target);
  }
  if (typeof target === 'function') return target() ?? null;
  if (typeof Element !== 'undefined' && target instanceof Element) return target;
  return (target as { current: Element | null }).current ?? null;
};

const isFullyVisible = (element: Element) => {
  const rect = element.getBoundingClientRect();
  const view = element.ownerDocument.defaultView ?? window;
  return rect.top >= 0 && rect.left >= 0 && rect.bottom <= view.innerHeight && rect.right <= view.innerWidth;
};

/**
 * One step of a tour. Registers itself with the `Tour` (steps are counted in
 * the order they mount) and renders its children only while it is the
 * active step of an open tour. While active it resolves its target, scrolls
 * it into view and publishes it to `TourOverlay`.
 */
export const TourStep = ({ target, side = 'bottom', align = 'center', sideOffset = 12, scrollIntoView = true, children }: TourStepProps) => {
  const { isOpen, active, baseId, registerStep, unregisterStep, getStepIndex, setActiveTarget } = useTourContext();
  const id = useId();

  useLayoutEffect(() => {
    registerStep(id);
    return () => unregisterStep(id);
  }, [id, registerStep, unregisterStep]);

  const index = getStepIndex(id);
  const isActive = isOpen && index !== -1 && index === active;

  const [resolvedTarget, setResolvedTarget] = useState<Element | null>(null);
  const scrolledRef = useRef(false);

  useLayoutEffect(() => {
    if (!isActive) {
      scrolledRef.current = false;
      return;
    }
    const element = resolveTourTarget(target);
    setResolvedTarget(element);
    setActiveTarget(element);

    if (element && scrollIntoView && !scrolledRef.current) {
      scrolledRef.current = true;
      if (!isFullyVisible(element) && typeof element.scrollIntoView === 'function') {
        element.scrollIntoView(scrollIntoView === true ? DEFAULT_SCROLL : scrollIntoView);
      }
    }
  }, [isActive, target, scrollIntoView, setActiveTarget]);

  // Clear the published target when this step stops being the active one.
  useLayoutEffect(() => {
    if (!isActive) return;
    return () => setActiveTarget(null);
  }, [isActive, setActiveTarget]);

  const contextValue = useMemo<TourStepContextValue>(
    () => ({
      index,
      target: resolvedTarget,
      side,
      align,
      sideOffset,
      titleId: `${baseId}-step-${index}-title`,
      descriptionId: `${baseId}-step-${index}-description`,
    }),
    [index, resolvedTarget, side, align, sideOffset, baseId],
  );

  if (!isActive) return null;

  return <TourStepContext.Provider value={contextValue}>{children}</TourStepContext.Provider>;
};

TourStep.displayName = 'TourStep';
