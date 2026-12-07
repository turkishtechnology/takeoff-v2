import type { ElementType, ReactNode } from 'react';
import type {
  PolymorphicProps,
  PopconfirmContentProps as SparPopconfirmContentProps,
  PopconfirmDescriptionProps as SparPopconfirmDescriptionProps,
  PopconfirmProps as SparPopconfirmProps,
  PopconfirmTitleProps as SparPopconfirmTitleProps,
  PopconfirmTriggerProps as SparPopconfirmTriggerProps,
} from '@turkish-technology/spar';

import type { ClassNamesMap, ComponentThemeConfig, SlotPropsMap, StateOnlyComponentThemeConfig } from '../../core';
import type { ButtonAppearance, ButtonVariant } from '../button/types';

/**
 * Color variant of the popconfirm panel (Figma: dark, white, info, success,
 * danger, warning). It also picks the default icon and button colours.
 * @defaultValue 'white'
 */
export type PopconfirmVariant = 'white' | 'dark' | 'info' | 'success' | 'warning' | 'danger';

export type PopconfirmTriggerSlot = 'root';
export type PopconfirmContentSlot = 'root';
export type PopconfirmIconSlot = 'root';
export type PopconfirmTitleSlot = 'root';
export type PopconfirmDescriptionSlot = 'root';
export type PopconfirmActionsSlot = 'root';
export type PopconfirmCancelSlot = 'root';
export type PopconfirmConfirmSlot = 'root';
export type PopconfirmArrowSlot = 'root';

/** Render state passed to function children of `Popconfirm.Cancel` / `Popconfirm.Confirm`. */
export interface PopconfirmActionRenderProps {
  /** Whether an async `onConfirm` is in flight. */
  isPending: boolean;
}

/**
 * Public props for the Popconfirm root. State-only: Spar renders Popover's
 * plain `<div data-state>` around the children, so there is no `as`,
 * `className`, `classNames` or `slotProps` here. Style the parts instead.
 */
export type PopconfirmProps =
  // Spar Popconfirm root: Popover's open state + disable, and the confirm /
  // cancel callbacks (async `onConfirm` → pending). Popover's `modal` is not
  // offered by Spar: a popconfirm is a non-modal confirmation.
  Pick<SparPopconfirmProps, 'id' | 'open' | 'defaultOpen' | 'onOpenChange' | 'disabled' | 'onConfirm' | 'onCancel' | 'children'>;

export interface PopconfirmTriggerOwnProps {
  /** Per-slot extra classes. */
  classNames?: ClassNamesMap<PopconfirmTriggerSlot>;
  /** Per-slot HTML-attribute overrides. */
  slotProps?: SlotPropsMap<PopconfirmTriggerSlot>;
}

export type PopconfirmTriggerProps<T extends ElementType = 'button'> = PolymorphicProps<
  'button',
  T,
  PopconfirmTriggerOwnProps &
    // Popover's trigger surface. `children` is picked so the render-prop form
    // (`{ isOpen, open, close, toggle }`) flows through.
    Pick<SparPopconfirmTriggerProps, 'children'>
>;

export interface PopconfirmContentOwnProps {
  /**
   * Color variant.
   * @defaultValue 'white'
   */
  variant?: PopconfirmVariant;
  /** Per-slot extra classes. */
  classNames?: ClassNamesMap<PopconfirmContentSlot>;
  /** Per-slot HTML-attribute overrides. */
  slotProps?: SlotPropsMap<PopconfirmContentSlot>;
}

export type PopconfirmContentProps<T extends ElementType = 'div'> = PolymorphicProps<
  'div',
  T,
  PopconfirmContentOwnProps &
    // Placement (side, default `bottom`; align), portal container and Popover's dismiss / focus hooks
    // (all cancelable with `preventDefault()`). `trapFocus` does not exist on
    // Spar's PopconfirmContent: the confirmation is non-modal.
    Pick<
      SparPopconfirmContentProps,
      'side' | 'align' | 'container' | 'onOpenAutoFocus' | 'onCloseAutoFocus' | 'onEscapeKeyDown' | 'onPointerDownOutside' | 'onFocusOutside' | 'onInteractOutside'
    >
>;

export interface PopconfirmIconOwnProps {
  /**
   * Custom glyph. Omit for the variant's default: a status sign for `info` /
   * `success` / `warning` / `danger`, a warning circle for `white` / `dark`.
   */
  children?: ReactNode;
  /** Per-slot extra classes. */
  classNames?: ClassNamesMap<PopconfirmIconSlot>;
  /** Per-slot HTML-attribute overrides. */
  slotProps?: SlotPropsMap<PopconfirmIconSlot>;
}

export type PopconfirmIconProps<T extends ElementType = 'span'> = PolymorphicProps<'span', T, PopconfirmIconOwnProps>;

export interface PopconfirmTitleOwnProps {
  /** Per-slot extra classes. */
  classNames?: ClassNamesMap<PopconfirmTitleSlot>;
  /** Per-slot HTML-attribute overrides. */
  slotProps?: SlotPropsMap<PopconfirmTitleSlot>;
}

export type PopconfirmTitleProps<T extends ElementType = 'div'> = PolymorphicProps<
  'div',
  T,
  PopconfirmTitleOwnProps &
    // Spar title: renders the element whose id labels the content. Nothing
    // beyond its children is picked.
    Pick<SparPopconfirmTitleProps, 'children'>
>;

export interface PopconfirmDescriptionOwnProps {
  /** Per-slot extra classes. */
  classNames?: ClassNamesMap<PopconfirmDescriptionSlot>;
  /** Per-slot HTML-attribute overrides. */
  slotProps?: SlotPropsMap<PopconfirmDescriptionSlot>;
}

export type PopconfirmDescriptionProps<T extends ElementType = 'p'> = PolymorphicProps<
  'p',
  T,
  PopconfirmDescriptionOwnProps &
    // Spar description: renders the element whose id describes the content.
    // Nothing beyond its children is picked.
    Pick<SparPopconfirmDescriptionProps, 'children'>
>;

export interface PopconfirmActionsOwnProps {
  /** Per-slot extra classes. */
  classNames?: ClassNamesMap<PopconfirmActionsSlot>;
  /** Per-slot HTML-attribute overrides. */
  slotProps?: SlotPropsMap<PopconfirmActionsSlot>;
}

export type PopconfirmActionsProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, PopconfirmActionsOwnProps>;

interface PopconfirmActionOwnProps<TSlot extends string> {
  /**
   * Button color. Defaults from the content variant (see the docs table).
   */
  variant?: ButtonVariant;
  /**
   * Button appearance.
   */
  appearance?: ButtonAppearance;
  /** Content before the label (Button's slot vocabulary). */
  startContent?: ReactNode;
  /** Content after the label (Button's slot vocabulary). */
  endContent?: ReactNode;
  /**
   * Label, or a render function receiving `{ isPending }`. Defaults to the
   * English label in `defaults.ts`.
   */
  children?: ReactNode | ((state: PopconfirmActionRenderProps) => ReactNode);
  /** Per-slot extra classes. */
  classNames?: ClassNamesMap<TSlot>;
  /** Per-slot HTML-attribute overrides. */
  slotProps?: SlotPropsMap<TSlot>;
}

export type PopconfirmCancelOwnProps = PopconfirmActionOwnProps<PopconfirmCancelSlot>;
export type PopconfirmConfirmOwnProps = PopconfirmActionOwnProps<PopconfirmConfirmSlot>;

/**
 * `Popconfirm.Cancel`: a small Takeoff `Button` that runs `onCancel` and
 * closes. A consumer `onClick` runs first; `preventDefault()` vetoes.
 */
export type PopconfirmCancelProps<T extends ElementType = 'button'> = PolymorphicProps<'button', T, PopconfirmCancelOwnProps>;

/**
 * `Popconfirm.Confirm`: a small Takeoff `Button` that runs `onConfirm`, and
 * shows the loading state while an async `onConfirm` is pending. A consumer
 * `onClick` runs first; `preventDefault()` vetoes.
 */
export type PopconfirmConfirmProps<T extends ElementType = 'button'> = PolymorphicProps<'button', T, PopconfirmConfirmOwnProps>;

export interface PopconfirmArrowOwnProps {
  /** Per-slot extra classes. */
  classNames?: ClassNamesMap<PopconfirmArrowSlot>;
  /** Per-slot HTML-attribute overrides. */
  slotProps?: SlotPropsMap<PopconfirmArrowSlot>;
}

export type PopconfirmArrowProps<T extends ElementType = 'svg'> = PolymorphicProps<'svg', T, PopconfirmArrowOwnProps>;

declare module '../../core/theme' {
  interface ComponentThemeRegistry {
    Popconfirm: StateOnlyComponentThemeConfig<PopconfirmProps>;
    PopconfirmTrigger: ComponentThemeConfig<PopconfirmTriggerProps, PopconfirmTriggerSlot>;
    PopconfirmContent: ComponentThemeConfig<PopconfirmContentProps, PopconfirmContentSlot>;
    PopconfirmIcon: ComponentThemeConfig<PopconfirmIconProps, PopconfirmIconSlot>;
    PopconfirmTitle: ComponentThemeConfig<PopconfirmTitleProps, PopconfirmTitleSlot>;
    PopconfirmDescription: ComponentThemeConfig<PopconfirmDescriptionProps, PopconfirmDescriptionSlot>;
    PopconfirmActions: ComponentThemeConfig<PopconfirmActionsProps, PopconfirmActionsSlot>;
    PopconfirmCancel: ComponentThemeConfig<PopconfirmCancelProps, PopconfirmCancelSlot>;
    PopconfirmConfirm: ComponentThemeConfig<PopconfirmConfirmProps, PopconfirmConfirmSlot>;
    PopconfirmArrow: ComponentThemeConfig<PopconfirmArrowProps, PopconfirmArrowSlot>;
  }
}
