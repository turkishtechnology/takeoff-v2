import type { ElementType, KeyboardEvent } from 'react';
import { toLtrArrowKey } from '@/utils';
import { useMegaMenuContext } from './hooks';
import { NAV_ATTRIBUTE } from './focus';
import type { MegaMenuListProps } from './types';

/**
 * The list of top-level items. Arrow keys along the list's orientation move
 * focus between the triggers and top-level links (wrapping), Home / End to
 * the first / last. Keys pressed inside an open panel are left alone.
 */
export const MegaMenuList = <T extends ElementType = 'ul'>({ as, onKeyDown, children, ...props }: MegaMenuListProps<T>) => {
  const Component = as || 'ul';
  const { orientation } = useMegaMenuContext();

  const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    onKeyDown?.(event);
    const target = event.target as HTMLElement;
    if (event.defaultPrevented || !target.hasAttribute(NAV_ATTRIBUTE)) {
      return;
    }
    const [previousKey, nextKey] = orientation === 'horizontal' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
    // Read after the cheap bail-outs: resolving the direction costs a style read.
    const key = toLtrArrowKey(event.key, event.currentTarget);
    if (![previousKey, nextKey, 'Home', 'End'].includes(key)) {
      return;
    }
    const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(`[${NAV_ATTRIBUTE}]`)).filter(
      element => !(element as HTMLButtonElement).disabled && element.getAttribute('aria-disabled') !== 'true',
    );
    if (controls.length === 0) {
      return;
    }
    const index = controls.indexOf(target);
    let next: HTMLElement | undefined;
    if (key === 'Home') {
      next = controls[0];
    } else if (key === 'End') {
      next = controls[controls.length - 1];
    } else {
      const step = key === nextKey ? 1 : -1;
      next = controls[(index + step + controls.length) % controls.length];
    }
    event.preventDefault();
    next?.focus();
  };

  return (
    <Component {...props} data-orientation={orientation} onKeyDown={handleKeyDown}>
      {children}
    </Component>
  );
};

MegaMenuList.displayName = 'MegaMenuList';
