import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ElementType, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { toLtrArrowKey } from '@/utils';
import { createPortal } from 'react-dom';
import { useDocumentEvent, useFloating, useFocusTrap, useMergedRef } from '@/hooks';
import type { Align, Side } from '../../types';
import { TourContentContext, useTourContext, useTourStepContext } from './hooks';
import type { TourContentContextValue, TourContentProps } from './types';

const CENTERED_STYLES: CSSProperties = {
  position: 'fixed',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
};

const isEditable = (element: EventTarget | null) => {
  if (!(element instanceof HTMLElement)) return false;
  if (element.isContentEditable) return true;
  const tag = element.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
};

/**
 * The card of the active step. Portaled, `role="dialog"`, named by
 * `TourTitle` and described by `TourDescription`.
 *
 * With a target it is positioned next to it (Floating UI: flips to the
 * opposite side and shifts to stay on screen; `data-reference-hidden` marks
 * a target scrolled out of view);
 * without one it is centered on screen (`data-placement="center"`).
 *
 * Takes focus every time a step opens. In a modal tour Tab cycles inside it.
 * Escape anywhere closes the tour (`closeOnEscape`), ArrowRight / ArrowLeft
 * inside it move between steps (`keyboardNavigation`).
 */
export const TourContent = <T extends ElementType = 'div'>({ as, container, onOpenAutoFocus, onEscapeKeyDown, onKeyDown, style, ref, children, ...props }: TourContentProps<T>) => {
  const Component = as || 'div';
  const { isOpen, active, count, modal, keyboardNavigation, closeOnEscape, next, prev, close } = useTourContext();
  const { target, side, align, sideOffset, titleId, descriptionId } = useTourStepContext();

  const contentRef = useRef<HTMLElement | null>(null);
  const mergedRef = useMergedRef(contentRef as React.RefObject<Element | null>, ref as React.Ref<Element>);

  // The arrow element is read on render by useFloating; mirror the ref into
  // state so the first measurement re-runs once the arrow has mounted.
  const arrowRef = useRef<Element | null>(null);
  const [arrowElement, setArrowElement] = useState<Element | null>(null);
  useLayoutEffect(() => {
    if (arrowRef.current !== arrowElement) setArrowElement(arrowRef.current);
  });

  const { floatingStyles, arrowStyles, placement, refs, middlewareData } = useFloating({
    side,
    align,
    offset: sideOffset,
    arrowRef: target ? arrowElement : null,
  });

  useLayoutEffect(() => {
    refs.setReference(target);
  }, [refs, target]);

  const setFloating = useCallback(
    (node: Element | null) => {
      mergedRef(node);
      refs.setFloating(node as HTMLElement | null);
    },
    [mergedRef, refs],
  );

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const onOpenAutoFocusRef = useRef(onOpenAutoFocus);
  onOpenAutoFocusRef.current = onOpenAutoFocus;

  // Each step mounts its own content, so this runs once per step.
  useEffect(() => {
    if (!mounted) return;
    const element = contentRef.current;
    if (!element) return;
    const event = new Event('openautofocus', { cancelable: true });
    onOpenAutoFocusRef.current?.(event);
    if (!event.defaultPrevented) {
      element.focus({ preventScroll: true });
    }
  }, [mounted]);

  useFocusTrap(contentRef, !!(isOpen && mounted && modal));

  const handleEscape = useCallback(
    (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented || !closeOnEscape) return;
      onEscapeKeyDown?.(event);
      if (event.defaultPrevented) return;
      event.preventDefault();
      close('escape');
    },
    [closeOnEscape, onEscapeKeyDown, close],
  );

  useDocumentEvent('keydown', handleEscape, isOpen && mounted);

  const handleKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLElement>) => {
      onKeyDown?.(event as ReactKeyboardEvent<HTMLDivElement>);
      if (event.defaultPrevented || !keyboardNavigation || isEditable(event.target)) return;
      // "Next" is the arrow that points along the reading direction.
      const key = toLtrArrowKey(event.key, event.currentTarget);
      if (key === 'ArrowRight') {
        event.preventDefault();
        // Arrow keys never finish the tour; only Next on the last step does.
        if (active < count - 1) next();
      } else if (key === 'ArrowLeft') {
        event.preventDefault();
        prev();
      }
    },
    [onKeyDown, keyboardNavigation, active, count, next, prev],
  );

  const [placedSide, placedAlign = 'center'] = placement.split('-') as [Side, Align | undefined];

  const contentContextValue = useMemo<TourContentContextValue>(() => ({ arrowRef, arrowStyles, side: placedSide, align: placedAlign }), [arrowStyles, placedSide, placedAlign]);

  if (!isOpen || !mounted) return null;

  const isCentered = !target;
  const isReferenceHidden = !isCentered && !!middlewareData.hide?.referenceHidden;

  const contentProps = {
    'ref': setFloating,
    'role': 'dialog',
    'aria-modal': modal ? 'true' : undefined,
    'aria-labelledby': titleId,
    'aria-describedby': descriptionId,
    'tabIndex': -1,
    'data-state': 'open',
    'data-placement': isCentered ? 'center' : placedSide,
    'data-side': isCentered ? undefined : placedSide,
    'data-align': isCentered ? undefined : placedAlign,
    'data-reference-hidden': isReferenceHidden ? '' : undefined,
    'style': {
      ...(isCentered ? CENTERED_STYLES : floatingStyles),
      ...style,
    },
    ...props,
    'onKeyDown': handleKeyDown,
  };

  return createPortal(
    <TourContentContext.Provider value={contentContextValue}>
      <Component {...contentProps}>{children}</Component>
    </TourContentContext.Provider>,
    container || document.body,
  );
};

TourContent.displayName = 'TourContent';
