import { useEffect, useLayoutEffect, useRef, useState, type ElementType } from 'react';
import { createPortal } from 'react-dom';
import { autoUpdate } from '@floating-ui/react-dom';
import { useMergedRef } from '@/hooks';
import { useTourContext } from './hooks';
import type { TourOverlayProps } from './types';

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Viewport {
  width: number;
  height: number;
}

const roundedRectPath = ({ x, y, width, height }: Box, radius: number) => {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  return [
    `M${x + r},${y}`,
    `H${x + width - r}`,
    `A${r},${r} 0 0 1 ${x + width},${y + r}`,
    `V${y + height - r}`,
    `A${r},${r} 0 0 1 ${x + width - r},${y + height}`,
    `H${x + r}`,
    `A${r},${r} 0 0 1 ${x},${y + height - r}`,
    `V${y + r}`,
    `A${r},${r} 0 0 1 ${x + r},${y}`,
    'Z',
  ].join(' ');
};

/**
 * Build the overlay path: the full viewport with the spotlight cut out
 * (`fill-rule="evenodd"`). Exported for tests.
 */
export const getTourOverlayPath = (viewport: Viewport, spotlight: Box | null, radius: number) => {
  const outer = `M0,0 H${viewport.width} V${viewport.height} H0 Z`;
  return spotlight ? `${outer} ${roundedRectPath(spotlight, radius)}` : outer;
};

const readViewport = (): Viewport => ({
  width: typeof window === 'undefined' ? 0 : window.innerWidth,
  height: typeof window === 'undefined' ? 0 : window.innerHeight,
});

/**
 * Dimmed backdrop of an open tour with a spotlight cutout around the active
 * step's target. Renders a full-viewport `<svg>` (portaled, `position: fixed`)
 * whose single path covers everything but the cutout, so the target stays
 * visible and undimmed. The cutout follows the target on scroll, resize and
 * layout changes.
 *
 * The svg itself has `pointer-events: none`; the path receives pointer input,
 * so the page under the dim cannot be clicked. With `allowTargetInteraction`
 * the cutout lets clicks through to the target, otherwise a transparent
 * shield covers it.
 *
 * Steps without a target dim the whole screen.
 */
export const TourOverlay = <T extends ElementType = 'svg'>({
  as,
  padding = 4,
  radius = 8,
  allowTargetInteraction = false,
  container,
  style,
  ref,
  ...props
}: TourOverlayProps<T>) => {
  const Component = as || 'svg';
  const { isOpen, activeTarget } = useTourContext();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const mergedRef = useMergedRef(svgRef as React.RefObject<Element | null>, ref as React.Ref<Element>);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const [viewport, setViewport] = useState<Viewport>(readViewport);
  const [rect, setRect] = useState<Box | null>(null);

  useLayoutEffect(() => {
    if (!isOpen) return;

    const update = () => {
      setViewport(prev => {
        const nextViewport = readViewport();
        return prev.width === nextViewport.width && prev.height === nextViewport.height ? prev : nextViewport;
      });
      if (!activeTarget) {
        setRect(null);
        return;
      }
      const box = activeTarget.getBoundingClientRect();
      setRect(prev =>
        prev && prev.x === box.left && prev.y === box.top && prev.width === box.width && prev.height === box.height
          ? prev
          : { x: box.left, y: box.top, width: box.width, height: box.height },
      );
    };

    update();
    window.addEventListener('resize', update);
    // autoUpdate re-runs on ancestor scroll, element resize and layout shift.
    const stop = activeTarget && svgRef.current ? autoUpdate(activeTarget, svgRef.current as unknown as HTMLElement, update) : undefined;
    return () => {
      window.removeEventListener('resize', update);
      stop?.();
    };
  }, [isOpen, activeTarget, mounted]);

  if (!isOpen || !mounted) return null;

  const spotlight = rect
    ? {
        x: rect.x - padding,
        y: rect.y - padding,
        width: rect.width + padding * 2,
        height: rect.height + padding * 2,
      }
    : null;

  const isSvg = Component === 'svg';

  const overlay = (
    <Component
      ref={mergedRef}
      aria-hidden="true"
      data-state="open"
      data-spotlight={spotlight ? '' : undefined}
      {...(isSvg ? { width: viewport.width, height: viewport.height, viewBox: `0 0 ${viewport.width} ${viewport.height}` } : {})}
      style={{ position: 'fixed', inset: 0, pointerEvents: 'none', ...style }}
      {...props}
    >
      <path data-tour-overlay-mask="" d={getTourOverlayPath(viewport, spotlight, radius)} fillRule="evenodd" fill="rgba(0, 0, 0, 0.5)" style={{ pointerEvents: 'auto' }} />
      {spotlight && !allowTargetInteraction ? (
        <rect
          data-tour-overlay-shield=""
          x={spotlight.x}
          y={spotlight.y}
          width={spotlight.width}
          height={spotlight.height}
          fill="transparent"
          style={{ pointerEvents: 'auto' }}
        />
      ) : null}
    </Component>
  );

  return createPortal(overlay, container || document.body);
};

TourOverlay.displayName = 'TourOverlay';
