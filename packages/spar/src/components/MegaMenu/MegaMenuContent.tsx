import { useEffect, useRef, type ElementType } from 'react';
import { useMergedRef } from '@/hooks';
import { MegaMenuContentContext, useMegaMenuContext, useMegaMenuItemContext } from './hooks';
import { getFirstFocusable } from './focus';
import type { MegaMenuContentProps } from './types';

/**
 * The panel of an item. Rendered in place (after the trigger in the DOM, so
 * Tab moves from the trigger into the panel) while the item is open, or
 * always with `forceMount` (then `hidden` while closed). Opened with the arrow
 * key, it focuses its first focusable element.
 */
export const MegaMenuContent = <T extends ElementType = 'div'>({ as, forceMount = false, ref, children, ...props }: MegaMenuContentProps<T>) => {
  const Component = as || 'div';
  const { orientation, focusOnOpen } = useMegaMenuContext();
  const { value, isOpen, contentId, triggerId, setHasContent } = useMegaMenuItemContext();
  const contentRef = useRef<HTMLElement | null>(null);
  const mergedRef = useMergedRef(contentRef, ref);

  useEffect(() => {
    setHasContent(true);
    return () => setHasContent(false);
  }, [setHasContent]);

  useEffect(() => {
    if (!isOpen || focusOnOpen.current !== value) {
      return;
    }
    focusOnOpen.current = '';
    if (contentRef.current) {
      getFirstFocusable(contentRef.current)?.focus();
    }
  }, [isOpen, focusOnOpen, value]);

  if (!isOpen && !forceMount) {
    return null;
  }

  return (
    <MegaMenuContentContext.Provider value={true}>
      <Component
        id={contentId}
        aria-labelledby={triggerId}
        {...props}
        ref={mergedRef}
        hidden={!isOpen || undefined}
        data-state={isOpen ? 'open' : 'closed'}
        data-orientation={orientation}
      >
        {children}
      </Component>
    </MegaMenuContentContext.Provider>
  );
};

MegaMenuContent.displayName = 'MegaMenuContent';
