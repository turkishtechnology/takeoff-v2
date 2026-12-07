import { useId, useLayoutEffect, useRef, type ElementType } from 'react';
import { useMergedRef } from '@/hooks';
import { useSplitterContext } from './hooks';
import type { SplitterPanelProps } from './types';

/**
 * One resizable area of a Splitter. Its size is applied as an inline `flex`
 * value (`<size> 1 0px`), so panels share the space the handles leave.
 * Carries `data-collapsed` while a collapsible panel is at 0.
 */
export const SplitterPanel = <T extends ElementType = 'div'>({
  as,
  id: providedId,
  minSize = 0,
  maxSize = 100,
  collapsible = false,
  style,
  ref,
  children,
  ...props
}: SplitterPanelProps<T>) => {
  const Component = as || 'div';
  const { panelIds, sizes, registerPanel, unregisterPanel } = useSplitterContext();
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const nodeRef = useRef<HTMLElement | null>(null);
  const mergedRef = useMergedRef(nodeRef, ref);

  useLayoutEffect(() => {
    registerPanel(id, { node: nodeRef.current as HTMLElement, minSize, maxSize, collapsible });
  }, [id, minSize, maxSize, collapsible, registerPanel]);

  useLayoutEffect(() => () => unregisterPanel(id), [id, unregisterPanel]);

  // Until the panel has registered it takes an equal share.
  const size = sizes[panelIds.indexOf(id)];
  const collapsed = collapsible && size === 0;

  return (
    <Component {...props} ref={mergedRef} id={id} style={{ overflow: 'hidden', ...style, flex: `${size ?? 1} 1 0px` }} data-collapsed={collapsed ? '' : undefined}>
      {children}
    </Component>
  );
};

SplitterPanel.displayName = 'SplitterPanel';
