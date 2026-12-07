import { createComponentBase } from '../../core';

import type { SplitterHandleProps, SplitterHandleSlot, SplitterPanelProps, SplitterProps } from './types';

// @archetype inherited — wraps SparSplitter (the size model and the flex
// layout); the takeoff layer owns `tk-splitter` and the `type` hook.
export const SplitterBase = createComponentBase<SplitterProps, 'root'>({
  name: 'Splitter',
  slots: ['root'] as const,
  classes: { root: 'tk-splitter' },
});

// @archetype inherited — wraps SparSplitterPanel (registration, limits,
// inline flex size, data-collapsed).
export const SplitterPanelBase = createComponentBase<SplitterPanelProps, 'root'>({
  name: 'SplitterPanel',
  slots: ['root'] as const,
  classes: { root: 'tk-splitter-panel' },
});

// @archetype inherited — wraps SparSplitterHandle. `separator` wraps
// SparSplitterSeparator and `collapseButton` SparSplitterCollapseTrigger
// (both inherited); `thumb` is a react-enhancement marker with no Spar
// counterpart.
export const SplitterHandleBase = createComponentBase<SplitterHandleProps, SplitterHandleSlot>({
  name: 'SplitterHandle',
  slots: ['root', 'separator', 'thumb', 'collapseButton'] as const,
  classes: {
    root: 'tk-splitter-handle',
    separator: 'tk-splitter-handle-separator',
    thumb: 'tk-splitter-handle-thumb',
    collapseButton: 'tk-splitter-handle-collapse-button',
  },
});
