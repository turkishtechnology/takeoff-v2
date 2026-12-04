import { useMemo, type ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { DescriptionBase } from './base';
import { DescriptionProvider, type DescriptionContextValue } from './context';
import { DEFAULT_COLUMNS, DEFAULT_ORIENTATION, DEFAULT_SEPARATOR, DEFAULT_TYPE } from './defaults';
import type { DescriptionProps } from './types';

export const Description = <T extends ElementType = 'dl'>(props: DescriptionProps<T>) => {
  const theme = useComponentTheme('Description');

  const { rootAttrs, rest } = composeRootAttrs(DescriptionBase, props as DescriptionProps<'dl'>, theme, {
    stateAttrs: ({ type = DEFAULT_TYPE, columns = DEFAULT_COLUMNS, orientation = DEFAULT_ORIENTATION }) => ({
      'data-type': type,
      'data-columns': String(columns),
      'data-orientation': orientation,
    }),
  });

  const { type: _type, columns: _columns, orientation = DEFAULT_ORIENTATION, separator = DEFAULT_SEPARATOR, as, children, ref, ...nativeProps } = rest;

  const contextValue = useMemo<DescriptionContextValue>(() => ({ orientation, separator }), [orientation, separator]);
  const Component = (as ?? 'dl') as ElementType;

  return (
    <DescriptionProvider value={contextValue}>
      <Component {...nativeProps} {...rootAttrs} ref={ref}>
        {children}
      </Component>
    </DescriptionProvider>
  );
};

Description.displayName = 'Description';
