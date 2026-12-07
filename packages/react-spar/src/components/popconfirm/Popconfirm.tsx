import { Popconfirm as SparPopconfirm } from '@turkish-technology/spar';

import { useComponentTheme } from '../../provider';

import type { PopconfirmProps } from './types';

// State root: Spar's Popconfirm renders Popover's plain `<div data-state>`;
// there is no takeoff-owned root slot, so `composeRootAttrs` is skipped.
export const Popconfirm = (props: PopconfirmProps) => {
  const theme = useComponentTheme('Popconfirm');
  const merged = { ...theme?.defaultProps, ...props };

  const { children, ...sparProps } = merged;

  return <SparPopconfirm {...sparProps}>{children}</SparPopconfirm>;
};

Popconfirm.displayName = 'Popconfirm';
