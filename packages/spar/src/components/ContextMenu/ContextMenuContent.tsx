import type { ElementType } from 'react';
import { DropdownMenuContent } from '../DropdownMenu/DropdownMenuContent';
import type { DropdownMenuContentProps } from '../DropdownMenu/types';
import type { ContextMenuContentProps } from './types';

/**
 * The context menu's panel: DropdownMenuContent placed beside the anchor point, with its corner
 * at the pointer. Name it with `aria-label`.
 */
export const ContextMenuContent = <T extends ElementType = 'div'>({ side = 'right', align = 'start', sideOffset = 2, ...props }: ContextMenuContentProps<T>) => (
  <DropdownMenuContent<T> {...(props as DropdownMenuContentProps<T>)} side={side} align={align} sideOffset={sideOffset} />
);

ContextMenuContent.displayName = 'ContextMenuContent';
