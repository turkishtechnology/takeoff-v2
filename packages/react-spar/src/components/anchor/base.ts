import { createComponentBase } from '../../core';

import type { AnchorGroupProps, AnchorLinkProps, AnchorProps } from './types';

// @archetype inherited — wraps SparAnchor (the `<nav>` landmark, scroll spy and
// current section); the takeoff layer owns `tk-anchor`, the `size` /
// `placement` hooks and `list`, the react-enhancement `<ul>` holding the
// links and drawing the track.
export const AnchorBase = createComponentBase<AnchorProps, 'root' | 'list'>({
  name: 'Anchor',
  slots: ['root', 'list'] as const,
  classes: { root: 'tk-anchor', list: 'tk-anchor-list' },
});

// @archetype inherited — wraps SparAnchorLink (registration with the spy,
// aria-current, smooth scroll on press). `item` (the `<li>` around it),
// `content` and `label` are react-enhancement slots.
export const AnchorLinkBase = createComponentBase<AnchorLinkProps, 'root' | 'item' | 'content' | 'label'>({
  name: 'AnchorLink',
  slots: ['root', 'item', 'content', 'label'] as const,
  classes: { root: 'tk-anchor-link', item: 'tk-anchor-item', content: 'tk-anchor-link-content', label: 'tk-anchor-link-label' },
});

// @archetype react-enhancement — nested list of links (a sub-section level),
// no Spar counterpart: the spy is flat, nesting is markup and indent only.
// `item` is the `<li>` that holds the nested `<ul>`.
export const AnchorGroupBase = createComponentBase<AnchorGroupProps, 'root' | 'item'>({
  name: 'AnchorGroup',
  slots: ['root', 'item'] as const,
  classes: { root: 'tk-anchor-group', item: 'tk-anchor-item' },
});
