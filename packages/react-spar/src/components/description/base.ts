import { createComponentBase } from '../../core';

import type { DescriptionItemProps, DescriptionLabelProps, DescriptionLabelSlot, DescriptionProps, DescriptionValueProps } from './types';

// @archetype react-enhancement — Spar ships no description-list primitive, and
// a description list has no behavior to own (no state, keyboard, focus or ARIA
// beyond native <dl>/<dt>/<dd> semantics). If a Spar primitive lands upstream,
// these parts must migrate to Inherited in the same release
// (composition-archetype rule 3).
//
// One-off data-* justification (data-attribute-vocabulary.md rule 10):
// - `data-columns` (Variant, root): the column count (`1`–`4`); the recipe
//   builds the grid tracks from it.
export const DescriptionBase = createComponentBase<DescriptionProps, 'root'>({
  name: 'Description',
  slots: ['root'] as const,
  classes: { root: 'tk-description' },
});

// @archetype react-enhancement — no upstream part. The `dl > div` group of one
// term and its definition; carries the resolved `data-orientation`.
export const DescriptionItemBase = createComponentBase<DescriptionItemProps, 'root'>({
  name: 'DescriptionItem',
  slots: ['root'] as const,
  classes: { root: 'tk-description-item' },
});

// @archetype react-enhancement — no upstream part; the <dt>. `icon` and
// `separator` are aria-hidden decorations around the label text.
export const DescriptionLabelBase = createComponentBase<DescriptionLabelProps, DescriptionLabelSlot>({
  name: 'DescriptionLabel',
  slots: ['root', 'icon', 'separator'] as const,
  classes: {
    root: 'tk-description-label',
    icon: 'tk-description-label-icon',
    separator: 'tk-description-label-separator',
  },
});

// @archetype react-enhancement — no upstream part; the <dd>.
export const DescriptionValueBase = createComponentBase<DescriptionValueProps, 'root'>({
  name: 'DescriptionValue',
  slots: ['root'] as const,
  classes: { root: 'tk-description-value' },
});
