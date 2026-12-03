import { createComponentBase } from '../../core';

import type { ContextMenuContentProps, ContextMenuTriggerProps } from './types';

// @archetype inherited — wraps SparContextMenuTrigger (the area). Spar owns the
// opening gestures and emits `data-state` / `data-disabled`.
export const ContextMenuTriggerBase = createComponentBase<ContextMenuTriggerProps, 'root'>({
  name: 'ContextMenuTrigger',
  slots: ['root'] as const,
  classes: { root: 'tk-context-menu-trigger' },
});

// @archetype inherited — wraps SparContextMenuContent (DropdownMenuContent at
// the pointer). Re-emits the root `data-size`, since the panel is portalled.
export const ContextMenuContentBase = createComponentBase<ContextMenuContentProps, 'root'>({
  name: 'ContextMenuContent',
  slots: ['root'] as const,
  classes: { root: 'tk-context-menu-content' },
});

// Item / Group / Label / Separator / Viewport are Dropdown's parts (inherited
// archetype, see ../dropdown/base.ts) and keep their `tk-dropdown-*` classes.
