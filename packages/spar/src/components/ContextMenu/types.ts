import type { ElementType } from 'react';
import type { Align, PolymorphicProps, Side } from '../../types';
import type {
  DropdownMenuAnchor,
  DropdownMenuContentOwnProps,
  DropdownMenuFocusStrategy,
  DropdownMenuGroupProps,
  DropdownMenuItemProps,
  DropdownMenuLabelProps,
  DropdownMenuProps,
  DropdownMenuSeparatorProps,
  DropdownMenuViewportProps,
} from '../DropdownMenu/types';

/**
 * Props for ContextMenu component
 * @remarks Root managing the menu's open state; the menu opens from a `ContextMenuTrigger` area by
 * right-click, touch long-press or Shift+F10 / the ContextMenu key, placed at the pointer.
 */
export type ContextMenuProps = DropdownMenuProps;

/**
 * Props for ContextMenuTrigger component
 * @remarks The area that opens the menu. It gets no role: it is the consumer's content.
 */
export type ContextMenuTriggerProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T>;

/**
 * Own props for ContextMenuContent: DropdownMenuContent's, with placement defaults for a point.
 */
export interface ContextMenuContentOwnProps extends Omit<DropdownMenuContentOwnProps, 'side' | 'align' | 'sideOffset'> {
  /**
   * Side of the anchor point the panel opens on
   * @defaultValue 'right'
   */
  side?: Side;

  /**
   * Alignment against the anchor point
   * @defaultValue 'start'
   */
  align?: Align;

  /**
   * Distance in pixels between the panel and the anchor point
   * @defaultValue 2
   */
  sideOffset?: number;
}

/**
 * Props for ContextMenuContent component
 * @remarks DropdownMenuContent placed at the pointer. Name it with `aria-label`: there is no
 * trigger to label it.
 */
export type ContextMenuContentProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, ContextMenuContentOwnProps>;

/** Props for ContextMenuItem (DropdownMenuItem) */
export type ContextMenuItemProps<T extends ElementType = 'div'> = DropdownMenuItemProps<T>;

/** Props for ContextMenuGroup (DropdownMenuGroup) */
export type ContextMenuGroupProps<T extends ElementType = 'div'> = DropdownMenuGroupProps<T>;

/** Props for ContextMenuLabel (DropdownMenuLabel) */
export type ContextMenuLabelProps<T extends ElementType = 'div'> = DropdownMenuLabelProps<T>;

/** Props for ContextMenuSeparator (DropdownMenuSeparator) */
export type ContextMenuSeparatorProps<T extends ElementType = 'div'> = DropdownMenuSeparatorProps<T>;

/** Props for ContextMenuViewport (DropdownMenuViewport) */
export type ContextMenuViewportProps<T extends ElementType = 'div'> = DropdownMenuViewportProps<T>;

/**
 * Internal context value for ContextMenu
 * @internal
 */
export interface ContextMenuContextValue {
  /** Opens the menu at `anchor` (or moves it there), focusing per `focusStrategy`. */
  openAt: (anchor: DropdownMenuAnchor, focusStrategy: DropdownMenuFocusStrategy) => void;
  /** Registers the trigger area, the fallback anchor for a menu opened through `open`. */
  setArea: (element: HTMLElement | null) => void;
}
