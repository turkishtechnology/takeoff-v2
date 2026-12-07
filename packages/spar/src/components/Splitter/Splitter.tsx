import { useCallback, useMemo, useRef, useState, type ElementType } from 'react';
import { useControlledState } from '@/hooks';
import { SplitterContext } from './hooks';
import { normalizeSizes, sizesEqual } from './utils';
import type { SplitterContextValue, SplitterPanelEntry, SplitterProps } from './types';

const byDocumentOrder = ([, a]: [string, SplitterPanelEntry], [, b]: [string, SplitterPanelEntry]) =>
  a.node.compareDocumentPosition(b.node) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;

/**
 * Resizable panel group. Renders a flex container (a row, or a column when
 * `orientation="vertical"`) and owns the panel sizes: one percentage per
 * `SplitterPanel`, in document order, summing to 100. `SplitterHandle`s
 * placed between panels resize the two panels next to them.
 */
export const Splitter = <T extends ElementType = 'div'>({
  as,
  orientation = 'horizontal',
  sizes: controlledSizes,
  defaultSizes,
  onSizesChange,
  disabled = false,
  style,
  children,
  ...props
}: SplitterProps<T>) => {
  const Component = as || 'div';
  const [rawSizes, setRawSizes] = useControlledState(controlledSizes, defaultSizes, onSizesChange);
  const [entries, setEntries] = useState<Map<string, SplitterPanelEntry>>(() => new Map());
  const restoreSizes = useRef(new Map<string, number>());

  const ordered = useMemo(() => [...entries].sort(byDocumentOrder), [entries]);
  const panelIds = useMemo(() => ordered.map(([id]) => id), [ordered]);
  const panels = useMemo(() => ordered.map(([, entry]) => entry), [ordered]);
  const sizes = useMemo(() => normalizeSizes(rawSizes, panels.length), [rawSizes, panels.length]);

  const registerPanel = useCallback((id: string, entry: SplitterPanelEntry) => {
    setEntries(prev => new Map(prev).set(id, entry));
  }, []);

  const unregisterPanel = useCallback((id: string) => {
    setEntries(prev => {
      const next = new Map(prev);
      next.delete(id);
      return next;
    });
  }, []);

  const setSizes = useCallback(
    (next: number[]) => {
      if (sizesEqual(next, sizes)) {
        return;
      }
      // Remember what a panel measured before it collapsed, so expanding
      // brings it back to that size.
      panelIds.forEach((id, index) => {
        const previous = sizes[index] as number;
        if (next[index] === 0 && previous > 0) {
          restoreSizes.current.set(id, previous);
        }
      });
      setRawSizes(next);
    },
    [sizes, panelIds, setRawSizes],
  );

  const contextValue = useMemo<SplitterContextValue>(
    () => ({ orientation, disabled, panelIds, panels, sizes, setSizes, restoreSizes, registerPanel, unregisterPanel }),
    [orientation, disabled, panelIds, panels, sizes, setSizes, registerPanel, unregisterPanel],
  );

  return (
    <SplitterContext.Provider value={contextValue}>
      <Component
        {...props}
        style={{ display: 'flex', flexDirection: orientation === 'vertical' ? 'column' : 'row', ...style }}
        data-orientation={orientation}
        data-disabled={disabled ? '' : undefined}
      >
        {children}
      </Component>
    </SplitterContext.Provider>
  );
};

Splitter.displayName = 'Splitter';
