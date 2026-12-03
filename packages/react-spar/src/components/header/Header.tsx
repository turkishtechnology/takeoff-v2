import { useMemo, type ElementType } from 'react';
import { Header as SparHeader } from '@turkish-technology/spar';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { HeaderBase } from './base';
import { HeaderProvider } from './context';
import { DEFAULT_SIZE, DEFAULT_TYPE } from './defaults';
import type { HeaderProps } from './types';

export const Header = <T extends ElementType = 'header'>(props: HeaderProps<T>) => {
  const theme = useComponentTheme('Header');

  // `data-state` (menu open / closed) is Spar's; the wrapper owns only the
  // visual `size` / `type` / `sticky` hooks.
  const { rootAttrs, rest } = composeRootAttrs(HeaderBase, props as HeaderProps<'header'>, theme, {
    stateAttrs: ({ size = DEFAULT_SIZE, type = DEFAULT_TYPE, sticky }) => ({
      'data-size': size,
      'data-type': type,
      'data-sticky': sticky ? '' : undefined,
    }),
  });

  const { size = DEFAULT_SIZE, type: _type, sticky: _sticky, children, ref, ...sparProps } = rest;

  const contextValue = useMemo(() => ({ size }), [size]);

  return (
    <HeaderProvider value={contextValue}>
      <SparHeader {...sparProps} ref={ref} {...rootAttrs}>
        {children}
      </SparHeader>
    </HeaderProvider>
  );
};

Header.displayName = 'Header';
