import { useMemo, type CSSProperties, type ElementType } from 'react';

import { buildSlotAttrs, composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { AnchorGroupBase } from './base';
import { AnchorProvider, useAnchorOwnContext } from './context';
import type { AnchorGroupProps, AnchorGroupSlot } from './types';

export const AnchorGroup = <T extends ElementType = 'ul'>(props: AnchorGroupProps<T>) => {
  const theme = useComponentTheme('AnchorGroup');
  const { depth: parentDepth } = useAnchorOwnContext('Anchor.Group');
  const depth = parentDepth + 1;

  const { rootAttrs, rest } = composeRootAttrs<AnchorGroupProps, AnchorGroupSlot>(AnchorGroupBase, props as AnchorGroupProps<'ul'>, theme);
  const { as, style, children, ref, ...domProps } = rest;
  const { style: slotStyle, ...slotAttrs } = rootAttrs as Record<string, unknown> & { style?: CSSProperties };
  const Component = (as ?? 'ul') as ElementType;

  const itemSlotAttrs = buildSlotAttrs(AnchorGroupBase.getSlotProps('item'), 'item' as AnchorGroupSlot, {
    themeSlotProps: theme?.slotProps,
    themeClassNames: theme?.classNames,
    instanceSlotProps: props.slotProps,
    instanceClassNames: props.classNames,
  });

  const contextValue = useMemo(() => ({ depth }), [depth]);

  // The nesting level places the current-section indicator back on the root
  // track; layered last so neither the instance nor slot style overrides it.
  const depthVar = { '--tk-anchor-depth': depth } as CSSProperties;

  return (
    <li {...itemSlotAttrs}>
      <AnchorProvider value={contextValue}>
        <Component {...domProps} {...slotAttrs} style={{ ...style, ...slotStyle, ...depthVar }} ref={ref}>
          {children}
        </Component>
      </AnchorProvider>
    </li>
  );
};

AnchorGroup.displayName = 'Anchor.Group';
