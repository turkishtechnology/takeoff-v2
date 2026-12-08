import { useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';

import type { SlotAttrs, TableLiveDraft } from './context';
import type { TableStore } from './store';

const subscribeNothing = () => () => {};

/**
 * The `<table>` element. Its min-width (and width in `expand` mode) follows
 * the live draft of a drag, so a pointer move re-renders this element and the
 * affected header cells only: `children` keeps its identity, so React skips
 * the header and body.
 */
export const TableGrid = ({
  attrs,
  minWidth,
  expandMode,
  liveDraft,
  busy,
  children,
}: {
  attrs: SlotAttrs;
  minWidth: number | undefined;
  expandMode: boolean;
  liveDraft: TableStore<TableLiveDraft | null> | undefined;
  busy: boolean;
  children: ReactNode;
}) => {
  const liveMinWidth = useSyncExternalStore(
    liveDraft?.subscribe ?? subscribeNothing,
    () => liveDraft?.get()?.minWidth,
    // A live draft only exists during a pointer drag, so the server snapshot is always empty.
    () => undefined,
  );
  const width = liveMinWidth ?? minWidth;
  const style: CSSProperties | undefined = width != null ? { ...attrs.style, minWidth: width, ...(expandMode ? { width } : undefined) } : attrs.style;
  return (
    <table {...attrs} style={style} aria-busy={busy || undefined}>
      {children}
    </table>
  );
};
