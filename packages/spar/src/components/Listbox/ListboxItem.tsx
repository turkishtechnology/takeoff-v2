import { useEffect, useRef, type ElementType, type MouseEvent, type PointerEvent } from 'react';
import { useMergedRef } from '../../hooks';
import { useListboxContext } from './hooks';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import type { ListboxItemProps } from './types';

/**
 * One `role="option"`. A click (or Space / Enter while it is highlighted)
 * selects it in single mode and toggles it in multiple mode; a pointer press
 * also moves the highlight to it. `disabled` options are skipped by the
 * keyboard and ignore clicks.
 */
export const ListboxItem = <T extends ElementType = 'div'>({ as, children, value, disabled = false, textValue, ref, onClick, onPointerDown, ...props }: ListboxItemProps<T>) => {
  const Component = as || 'div';
  const context = useListboxContext();
  const { registerItem, unregisterItem } = context;
  const itemRef = useRef<HTMLElement>(null);
  const mergedRef = useMergedRef(itemRef, ref);

  const isDisabled = disabled || context.disabled;
  const isSelected = context.isSelected(value);
  const isHighlighted = context.highlightedValue === value;

  // Re-registers when its disabled state or `textValue` change, so the root reads them
  // fresh; the DOM node keeps the registry in document order.
  useIsomorphicLayoutEffect(() => {
    if (!itemRef.current) return;
    registerItem(value, itemRef.current, textValue);
    return () => unregisterItem(value);
  }, [registerItem, unregisterItem, value, isDisabled, textValue]);

  useEffect(() => {
    if (isHighlighted) itemRef.current?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }, [isHighlighted]);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    onPointerDown?.(event as PointerEvent<HTMLDivElement & HTMLElement>);
    if (!event.defaultPrevented && !isDisabled) context.setHighlightedValue(value);
  };

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    onClick?.(event as MouseEvent<HTMLDivElement & HTMLElement>);
    if (event.defaultPrevented || isDisabled) return;
    context.setHighlightedValue(value);
    context.selectItem(value);
  };

  return (
    <Component
      id={context.getOptionId(value)}
      {...props}
      ref={mergedRef}
      role="option"
      aria-selected={isSelected}
      aria-disabled={isDisabled || undefined}
      data-state={isSelected ? 'checked' : 'unchecked'}
      data-highlighted={isHighlighted ? '' : undefined}
      data-disabled={isDisabled ? '' : undefined}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
    >
      {typeof children === 'function' ? children({ isSelected, isHighlighted, disabled: isDisabled }) : children}
    </Component>
  );
};

ListboxItem.displayName = 'ListboxItem';
