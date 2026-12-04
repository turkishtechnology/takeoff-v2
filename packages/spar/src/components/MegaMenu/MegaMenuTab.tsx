import type { ElementType, PointerEvent } from 'react';
import { TabsTrigger } from '../Tabs/TabsTrigger';
import { useTabsContext } from '../Tabs/hooks';
import type { TabsTriggerProps } from '../Tabs/types';
import type { MegaMenuTabProps } from './types';

/**
 * Category tab inside a panel: a `TabsTrigger` (use it in a `Tabs` /
 * `TabsList`, usually `orientation="vertical"`) that a mouse pointer also
 * selects on hover, as mega menus switch categories. Keyboard, click and
 * ARIA are `TabsTrigger`'s. A consumer `onPointerEnter` runs first;
 * `preventDefault()` there skips the hover selection.
 */
export const MegaMenuTab = <T extends ElementType = 'button'>({ onPointerEnter, ...props }: MegaMenuTabProps<T>) => {
  const { onValueChange } = useTabsContext();
  const { value, disabled } = props as TabsTriggerProps<'button'>;

  const handlePointerEnter = (event: PointerEvent<HTMLButtonElement>) => {
    (onPointerEnter as ((event: PointerEvent<HTMLButtonElement>) => void) | undefined)?.(event);
    if (!event.defaultPrevented && !disabled && event.pointerType === 'mouse') {
      onValueChange(value);
    }
  };

  const triggerProps = { ...props, onPointerEnter: handlePointerEnter } as TabsTriggerProps<T>;
  return <TabsTrigger {...triggerProps} />;
};

MegaMenuTab.displayName = 'MegaMenuTab';
