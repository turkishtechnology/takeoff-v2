import { ContextMenu as SparContextMenu } from '@turkish-technology/spar';

import { useComponentTheme } from '../../provider';

import { ContextMenuProvider } from './context';
import { DEFAULT_SIZE } from './defaults';
import type { ContextMenuProps } from './types';

export const ContextMenu = (props: ContextMenuProps) => {
  const theme = useComponentTheme('ContextMenu');
  const merged = { ...theme?.defaultProps, ...props };

  const { size = DEFAULT_SIZE, children, ...sparProps } = merged;

  return (
    <ContextMenuProvider value={{ size }}>
      <SparContextMenu {...sparProps}>{children}</SparContextMenu>
    </ContextMenuProvider>
  );
};

ContextMenu.displayName = 'ContextMenu';
