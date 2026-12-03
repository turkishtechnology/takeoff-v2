import { useId, useMemo, useRef, useState, type ElementType, type KeyboardEvent } from 'react';
import { useControlledState } from '@/hooks';
import { HeaderContext } from './hooks';
import type { HeaderContextValue, HeaderProps } from './types';

/**
 * Page banner landmark. Renders a `<header>` and owns the open state of the
 * collapsible navigation menu that `HeaderMenuToggle` controls.
 *
 * Escape pressed inside the header (not inside a portalled popup) closes an
 * open menu and returns focus to the toggle. A consumer `onKeyDown` runs
 * first; calling `preventDefault()` in it keeps the menu open.
 */
export const Header = <T extends ElementType = 'header'>({
  as,
  id: providedId,
  open: controlledOpen,
  defaultOpen,
  onOpenChange,
  onKeyDown,
  children,
  ...props
}: HeaderProps<T>) => {
  const Component = as || 'header';
  const [isOpen = false, setOpen] = useControlledState(controlledOpen, defaultOpen, onOpenChange);
  const [hasNav, setHasNav] = useState(false);
  const toggleRef = useRef<HTMLElement | null>(null);

  const generatedId = useId();
  const navId = `${providedId ?? generatedId}-nav`;

  const contextValue = useMemo<HeaderContextValue>(() => ({ isOpen, setOpen, navId, hasNav, setHasNav, toggleRef }), [isOpen, setOpen, navId, hasNav]);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.key !== 'Escape' || !isOpen) {
      return;
    }
    // React bubbles events out of portals; a popup's Escape is its own.
    if (!event.currentTarget.contains(event.target as Node)) {
      return;
    }
    setOpen(false);
    toggleRef.current?.focus();
  };

  return (
    <HeaderContext.Provider value={contextValue}>
      <Component id={providedId} {...props} data-state={isOpen ? 'open' : 'closed'} onKeyDown={handleKeyDown}>
        {children}
      </Component>
    </HeaderContext.Provider>
  );
};

Header.displayName = 'Header';
