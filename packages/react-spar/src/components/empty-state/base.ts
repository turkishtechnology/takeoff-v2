import { createComponentBase } from '../../core';

import type { EmptyStateActionsProps, EmptyStateDescriptionProps, EmptyStateIconProps, EmptyStateProps, EmptyStateTitleProps } from './types';

// @archetype react-enhancement — Spar ships no empty-state primitive, and the
// block has no behavior to own (no state, keyboard, focus or ARIA). If a Spar
// primitive lands upstream, these parts must migrate to Inherited in the same
// release (composition-archetype rule 3). The root emits only existing
// vocabulary: `data-type` (surface) and `data-size`.
export const EmptyStateBase = createComponentBase<EmptyStateProps, 'root'>({
  name: 'EmptyState',
  slots: ['root'] as const,
  classes: { root: 'tk-empty-state' },
});

// @archetype react-enhancement — no upstream part; the illustration box.
export const EmptyStateIconBase = createComponentBase<EmptyStateIconProps, 'root'>({
  name: 'EmptyStateIcon',
  slots: ['root'] as const,
  classes: { root: 'tk-empty-state-icon' },
});

// @archetype react-enhancement — no upstream part; canonical title node.
export const EmptyStateTitleBase = createComponentBase<EmptyStateTitleProps, 'root'>({
  name: 'EmptyStateTitle',
  slots: ['root'] as const,
  classes: { root: 'tk-empty-state-title' },
});

// @archetype react-enhancement — no upstream part; canonical description node.
export const EmptyStateDescriptionBase = createComponentBase<EmptyStateDescriptionProps, 'root'>({
  name: 'EmptyStateDescription',
  slots: ['root'] as const,
  classes: { root: 'tk-empty-state-description' },
});

// @archetype react-enhancement — no upstream part; the button row.
export const EmptyStateActionsBase = createComponentBase<EmptyStateActionsProps, 'root'>({
  name: 'EmptyStateActions',
  slots: ['root'] as const,
  classes: { root: 'tk-empty-state-actions' },
});
