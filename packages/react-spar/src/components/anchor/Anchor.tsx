import type { ElementType } from 'react';
import { Anchor as SparAnchor } from '@turkish-technology/spar';

import { buildSlotAttrs, composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { AnchorBase } from './base';
import { AnchorProvider } from './context';
import { DEFAULT_LABEL, DEFAULT_PLACEMENT, DEFAULT_SIZE } from './defaults';
import type { AnchorProps, AnchorSlot } from './types';

const ROOT_CONTEXT = { depth: 0 };

export const Anchor = <T extends ElementType = 'nav'>(props: AnchorProps<T>) => {
  const theme = useComponentTheme('Anchor');

  // The current section (`aria-current` / `data-active` on links) is Spar's;
  // the wrapper owns only the visual `size` / `placement` hooks.
  const { rootAttrs, rest } = composeRootAttrs<AnchorProps, AnchorSlot>(AnchorBase, props as AnchorProps<'nav'>, theme, {
    stateAttrs: ({ size = DEFAULT_SIZE, placement = DEFAULT_PLACEMENT }) => ({
      'data-size': size,
      'data-placement': placement,
    }),
  });
  const { 'size': _size, 'placement': _placement, 'aria-label': ariaLabel, children, ref, ...sparProps } = rest;

  const listSlotAttrs = buildSlotAttrs(AnchorBase.getSlotProps('list'), 'list' as AnchorSlot, {
    themeSlotProps: theme?.slotProps,
    themeClassNames: theme?.classNames,
    instanceSlotProps: props.slotProps,
    instanceClassNames: props.classNames,
  });

  return (
    <AnchorProvider value={ROOT_CONTEXT}>
      {/* An empty label falls back to the default so the landmark keeps a name. */}
      <SparAnchor {...sparProps} aria-label={ariaLabel || DEFAULT_LABEL} ref={ref} {...rootAttrs}>
        <ul {...listSlotAttrs}>{children}</ul>
      </SparAnchor>
    </AnchorProvider>
  );
};

Anchor.displayName = 'Anchor';
