import { useLayoutEffect, useMemo, useRef, useState, type ElementType } from 'react';
import { useMergedRef } from '@/hooks';
import { SplitterHandleContext, useSplitterContext } from './hooks';
import { getHandleBounds, moveHandle } from './utils';
import type { SplitterCollapseAction, SplitterCollapseDirection, SplitterHandleContextValue, SplitterHandleProps } from './types';

/**
 * Container placed between two `SplitterPanel`s. It finds its neighbours by
 * document order and gives its `SplitterSeparator` and
 * `SplitterCollapseTrigger`s their state. Carries `data-orientation`,
 * `data-dragging` while a pointer drags it and `data-disabled`.
 */
export const SplitterHandle = <T extends ElementType = 'div'>({ as, disabled: handleDisabled = false, ref, children, ...props }: SplitterHandleProps<T>) => {
  const Component = as || 'div';
  const { orientation, disabled: rootDisabled, panelIds, panels, sizes, setSizes, restoreSizes } = useSplitterContext();
  const nodeRef = useRef<HTMLElement | null>(null);
  const mergedRef = useMergedRef(nodeRef, ref);
  const [index, setIndex] = useState(-1);
  const [isDragging, setDragging] = useState(false);
  const disabled = rootDisabled || handleDisabled;

  useLayoutEffect(() => {
    const node = nodeRef.current as HTMLElement;
    const before = panels.filter(panel => panel.node.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING).length;
    setIndex(before > 0 && before < panels.length ? before - 1 : -1);
  }, [panels]);

  const contextValue = useMemo<SplitterHandleContextValue>(() => {
    const before = panels[index];
    const after = panels[index + 1];
    const a = sizes[index] ?? 0;
    const b = sizes[index + 1] ?? 0;
    const bounds = getHandleBounds(sizes, index, panels);
    // Back to the size the panel had before it collapsed.
    const restoreSize = (panelIndex: number) => restoreSizes.current.get(panelIds[panelIndex] as string) ?? (panels[panelIndex]?.minSize || bounds.pair / 2);
    const moveTo = (target: number) => setSizes(moveHandle(sizes, index, target, panels, 'key'));

    const getCollapseAction = (direction: SplitterCollapseDirection): SplitterCollapseAction | null => {
      if (!before || !after) {
        return null;
      }
      if (direction === 'start') {
        if (after.collapsible && b === 0) return 'expand';
        return before.collapsible && bounds.lowest === 0 && a > 0 ? 'collapse' : null;
      }
      if (before.collapsible && a === 0) return 'expand';
      return after.collapsible && bounds.highest === bounds.pair && b > 0 ? 'collapse' : null;
    };

    const collapse = (direction: SplitterCollapseDirection) => {
      const action = getCollapseAction(direction);
      if (disabled || !action) {
        return;
      }
      if (direction === 'start') {
        moveTo(action === 'collapse' ? 0 : bounds.pair - restoreSize(index + 1));
      } else {
        moveTo(action === 'collapse' ? bounds.pair : restoreSize(index));
      }
    };

    const toggleCollapse = () => {
      if (before?.collapsible) {
        moveTo(a === 0 ? restoreSize(index) : 0);
        return true;
      }
      if (after?.collapsible) {
        moveTo(b === 0 ? bounds.pair - restoreSize(index + 1) : bounds.pair);
        return true;
      }
      return false;
    };

    return { index, disabled, isDragging, setDragging, getCollapseAction, collapse, toggleCollapse };
  }, [index, disabled, isDragging, panelIds, panels, sizes, setSizes, restoreSizes]);

  return (
    <SplitterHandleContext.Provider value={contextValue}>
      <Component {...props} ref={mergedRef} data-orientation={orientation} data-dragging={isDragging ? '' : undefined} data-disabled={disabled ? '' : undefined}>
        {children}
      </Component>
    </SplitterHandleContext.Provider>
  );
};

SplitterHandle.displayName = 'SplitterHandle';
