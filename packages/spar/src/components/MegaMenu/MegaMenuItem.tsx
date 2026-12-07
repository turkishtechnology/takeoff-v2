import { useMemo, useState, type ElementType } from 'react';
import { MegaMenuItemContext, useMegaMenuContext } from './hooks';
import type { MegaMenuItemContextValue, MegaMenuItemProps } from './types';

/**
 * One top-level entry of the menu: a `MegaMenuTrigger` with its
 * `MegaMenuContent`, or a plain `MegaMenuLink`. Carries `data-state` so styles
 * can mark the open item.
 */
export const MegaMenuItem = <T extends ElementType = 'li'>({ as, value, disabled: itemDisabled = false, children, ...props }: MegaMenuItemProps<T>) => {
  const Component = as || 'li';
  const { value: openValue, disabled: menuDisabled, baseId } = useMegaMenuContext();
  const [hasContent, setHasContent] = useState(false);

  const isOpen = value !== '' && openValue === value;
  const disabled = menuDisabled || itemDisabled;

  const contextValue = useMemo<MegaMenuItemContextValue>(
    () => ({
      value,
      isOpen,
      disabled,
      triggerId: `${baseId}-trigger-${value}`,
      contentId: `${baseId}-content-${value}`,
      hasContent,
      setHasContent,
    }),
    [value, isOpen, disabled, baseId, hasContent],
  );

  return (
    <MegaMenuItemContext.Provider value={contextValue}>
      <Component {...props} data-state={isOpen ? 'open' : 'closed'} data-disabled={disabled ? '' : undefined}>
        {children}
      </Component>
    </MegaMenuItemContext.Provider>
  );
};

MegaMenuItem.displayName = 'MegaMenuItem';
