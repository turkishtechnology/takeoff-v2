import type { ElementType } from 'react';
import type {
  ContextMenuContentProps as SparContextMenuContentProps,
  ContextMenuProps as SparContextMenuProps,
  ContextMenuTriggerProps as SparContextMenuTriggerProps,
  PolymorphicProps,
} from '@turkish-technology/spar';

import type { ClassNamesMap, SlotPropsMap, StateOnlyComponentThemeConfig } from '../../core';
import type { DropdownContentOwnProps, DropdownGroupProps, DropdownItemProps, DropdownLabelProps, DropdownSeparatorProps, DropdownViewportProps } from '../dropdown/types';

export type ContextMenuSize = 'small' | 'base' | 'large';

export type ContextMenuTriggerSlot = 'root';
export type ContextMenuContentSlot = 'root';

export interface ContextMenuOwnProps {
  /**
   * Size scale for the menu content and items.
   * @defaultValue 'base'
   */
  size?: ContextMenuSize;
}

/**
 * Public props for the ContextMenu root. State-only — renders no DOM, so no
 * polymorphic `as` and no native HTML props.
 */
export type ContextMenuProps = ContextMenuOwnProps &
  // Spar ContextMenu root owns controlled/uncontrolled open state, modal focus
  // behavior, disabled state (which leaves the browser's own menu in place),
  // close-on-select and child composition. Nothing is excluded: the root has no
  // other props.
  Pick<SparContextMenuProps, 'id' | 'open' | 'defaultOpen' | 'onOpenChange' | 'modal' | 'disabled' | 'closeOnSelect' | 'children'>;

export interface ContextMenuTriggerOwnProps {
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<ContextMenuTriggerSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<ContextMenuTriggerSlot>;
}

export type ContextMenuTriggerProps<T extends ElementType = 'div'> = PolymorphicProps<
  'div',
  T,
  ContextMenuTriggerOwnProps &
    // The area that opens the menu. Spar owns the gestures (right-click,
    // long-press, Shift+F10 / ContextMenu key); only `children` is picked, the
    // rest are native attributes of the rendered element.
    Pick<SparContextMenuTriggerProps, 'children'>
>;

export interface ContextMenuContentOwnProps extends Pick<DropdownContentOwnProps, 'onEscapeKeyDown' | 'onPointerDownOutside' | 'onFocusOutside'> {
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<ContextMenuContentSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<ContextMenuContentSlot>;
}

export type ContextMenuContentProps<T extends ElementType = 'div'> = PolymorphicProps<
  'div',
  T,
  ContextMenuContentOwnProps &
    // Placement against the pointer point and the portal container. The dismiss
    // callbacks come from Dropdown.Content's own declarations (same veto
    // semantics); no width prop — there is no trigger to match.
    Pick<SparContextMenuContentProps, 'side' | 'align' | 'sideOffset' | 'container'>
>;

/** `ContextMenu.Item` is `Dropdown.Item`. */
export type ContextMenuItemProps<T extends ElementType = 'div'> = DropdownItemProps<T>;
/** `ContextMenu.Group` is `Dropdown.Group`. */
export type ContextMenuGroupProps<T extends ElementType = 'div'> = DropdownGroupProps<T>;
/** `ContextMenu.Label` is `Dropdown.Label`. */
export type ContextMenuLabelProps<T extends ElementType = 'div'> = DropdownLabelProps<T>;
/** `ContextMenu.Separator` is `Dropdown.Separator`. */
export type ContextMenuSeparatorProps<T extends ElementType = 'div'> = DropdownSeparatorProps<T>;
/** `ContextMenu.Viewport` is `Dropdown.Viewport`. */
export type ContextMenuViewportProps<T extends ElementType = 'div'> = DropdownViewportProps<T>;

declare module '../../core/theme' {
  interface ComponentThemeRegistry {
    ContextMenu: StateOnlyComponentThemeConfig<ContextMenuProps>;
    ContextMenuTrigger: import('../../core').ComponentThemeConfig<ContextMenuTriggerProps, ContextMenuTriggerSlot>;
    ContextMenuContent: import('../../core').ComponentThemeConfig<ContextMenuContentProps, ContextMenuContentSlot>;
  }
}
