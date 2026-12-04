import type { ElementType, ReactNode } from 'react';
import type { DropdownMenuContentProps as SparDropdownMenuContentProps, DropdownMenuProps as SparDropdownMenuProps, PolymorphicProps } from '@turkish-technology/spar';

import type { ClassNamesMap, SlotPropsMap } from '../../core';
import type { ButtonVariant } from '../button/types';
import type { DropdownContentOwnProps, DropdownGroupProps, DropdownItemProps, DropdownLabelProps, DropdownSeparatorProps, DropdownViewportProps } from '../dropdown/types';

export type SplitButtonVariant = ButtonVariant;

/** The appearances the design draws (Figma `light` is Button's `filledLight`). */
export type SplitButtonAppearance = 'filled' | 'filledLight' | 'outlined';

export type SplitButtonSize = 'small' | 'base' | 'large';

/**
 * How the action and the menu toggle are combined (Figma "combination type").
 *
 * - `'basic'`: one joined button, the halves split by a divider line
 * - `'divided'`: joined, with a 2px gap between the halves
 * - `'relaxed'`: two separate buttons with a 4px gap
 */
export type SplitButtonType = 'basic' | 'divided' | 'relaxed';

export type SplitButtonSlot = 'root';
export type SplitButtonActionSlot = 'root';
export type SplitButtonTriggerSlot = 'root';
export type SplitButtonContentSlot = 'root';

export interface SplitButtonOwnProps {
  /**
   * Color variant, shared by both halves.
   * @defaultValue 'primary'
   */
  variant?: SplitButtonVariant;
  /**
   * Visual appearance, shared by both halves.
   * @defaultValue 'filled'
   */
  appearance?: SplitButtonAppearance;
  /**
   * Size scale for both halves and the menu.
   * @defaultValue 'base'
   */
  size?: SplitButtonSize;
  /**
   * How the halves are combined. See {@link SplitButtonType}.
   * @defaultValue 'basic'
   */
  type?: SplitButtonType;
  /**
   * Disables both halves: the action and the menu toggle. Use `disabled` on
   * `SplitButton.Action` or `SplitButton.Trigger` to disable only one.
   * @defaultValue false
   */
  disabled?: boolean;
  /**
   * Accessible name of the icon-only menu toggle. An empty string falls back
   * to the default so the toggle never loses its name.
   * @defaultValue 'More options'
   */
  triggerLabel?: string;
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<SplitButtonSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<SplitButtonSlot>;
}

/**
 * Public props for the SplitButton root: a `role="group"` element that also
 * owns the menu's open state.
 */
export type SplitButtonProps<T extends ElementType = 'div'> = PolymorphicProps<
  'div',
  T,
  SplitButtonOwnProps &
    // Spar DropdownMenu root state: open state, modality and close-on-select.
    // `disabled` is declared above (it also disables the action, not only the
    // menu) and `id` is left to the rendered element — the menu derives its
    // own ids.
    Pick<SparDropdownMenuProps, 'open' | 'defaultOpen' | 'onOpenChange' | 'modal' | 'closeOnSelect'>
>;

export interface SplitButtonActionOwnProps {
  /** Content rendered before the label — typically an icon. */
  startContent?: ReactNode;
  /** Content rendered after the label. */
  endContent?: ReactNode;
  /** Shows a spinner in place of the start/end content and blocks activation. */
  loading?: boolean;
  /**
   * Disables the action only; the menu toggle stays usable. Use the root's
   * `disabled` to disable both halves.
   */
  disabled?: boolean;
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<SplitButtonActionSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<SplitButtonActionSlot>;
}

/**
 * The primary action. Renders a Takeoff `Button` with the group's variant,
 * appearance and size; polymorphic (e.g. `as="a"` for a link action).
 */
export type SplitButtonActionProps<T extends ElementType = 'button'> = PolymorphicProps<'button', T, SplitButtonActionOwnProps>;

export interface SplitButtonTriggerOwnProps {
  /**
   * Replaces the default chevron glyph. The trigger stays icon-only; its
   * accessible name comes from the root's `triggerLabel` (or an explicit
   * `aria-label`).
   */
  children?: ReactNode;
  /**
   * Disables the menu toggle only; the action stays usable.
   */
  disabled?: boolean;
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<SplitButtonTriggerSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<SplitButtonTriggerSlot>;
}

/** The menu toggle. Spar owns the toggle behavior; no render-prop children (invariant icon chrome). */
export type SplitButtonTriggerProps<T extends ElementType = 'button'> = PolymorphicProps<'button', T, SplitButtonTriggerOwnProps>;

export interface SplitButtonContentOwnProps extends Pick<DropdownContentOwnProps, 'onEscapeKeyDown' | 'onPointerDownOutside' | 'onFocusOutside'> {
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<SplitButtonContentSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<SplitButtonContentSlot>;
}

export type SplitButtonContentProps<T extends ElementType = 'div'> = PolymorphicProps<
  'div',
  T,
  SplitButtonContentOwnProps &
    // Placement against the toggle and the portal container. `align` defaults
    // to `end` here so the panel lines up with the group's end edge. The
    // dismiss callbacks come from Dropdown.Content's declarations (same veto
    // semantics); no width prop — the toggle is not the group's width.
    Pick<SparDropdownMenuContentProps, 'side' | 'align' | 'sideOffset' | 'container'>
>;

/** `SplitButton.Item` is `Dropdown.Item`. */
export type SplitButtonItemProps<T extends ElementType = 'div'> = DropdownItemProps<T>;
/** `SplitButton.Group` is `Dropdown.Group`. */
export type SplitButtonGroupProps<T extends ElementType = 'div'> = DropdownGroupProps<T>;
/** `SplitButton.Label` is `Dropdown.Label`. */
export type SplitButtonLabelProps<T extends ElementType = 'div'> = DropdownLabelProps<T>;
/** `SplitButton.Separator` is `Dropdown.Separator`. */
export type SplitButtonSeparatorProps<T extends ElementType = 'div'> = DropdownSeparatorProps<T>;
/** `SplitButton.Viewport` is `Dropdown.Viewport`. */
export type SplitButtonViewportProps<T extends ElementType = 'div'> = DropdownViewportProps<T>;

declare module '../../core/theme' {
  interface ComponentThemeRegistry {
    SplitButton: import('../../core').ComponentThemeConfig<SplitButtonProps, SplitButtonSlot>;
    SplitButtonAction: import('../../core').ComponentThemeConfig<SplitButtonActionProps, SplitButtonActionSlot>;
    SplitButtonTrigger: import('../../core').ComponentThemeConfig<SplitButtonTriggerProps, SplitButtonTriggerSlot>;
    SplitButtonContent: import('../../core').ComponentThemeConfig<SplitButtonContentProps, SplitButtonContentSlot>;
  }
}
