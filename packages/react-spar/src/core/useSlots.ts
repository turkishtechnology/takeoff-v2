import { useCallback } from 'react';

import { buildSlotAttrs } from './buildSlotAttrs';
import type { ComponentBase, DataSlotName } from './createComponentBase';
import type { ClassNamesMap, SlotPropsMap } from './types';

/** The provider theme entry fields `useSlots` reads. Any `ComponentThemeConfig` fits. */
export interface UseSlotsTheme<TSlot extends string> {
  /** Shortcut for `classNames.root`; only the `root` slot uses it. */
  className?: string;
  classNames?: ClassNamesMap<TSlot>;
  slotProps?: SlotPropsMap<TSlot>;
}

/**
 * The instance's per-slot overrides. A component's own `props` fit as is: only
 * `classNames` and `slotProps` are read, never `className`.
 */
export interface UseSlotsInstance<TSlot extends string> {
  classNames?: ClassNamesMap<TSlot> | undefined;
  slotProps?: SlotPropsMap<TSlot> | undefined;
}

export interface UseSlotsOptions {
  /** The instance's own `className`, added to every slot this hook returns. Only for a part whose slots all sit on that one element. */
  className?: string | undefined;
  /**
   * Props the instance spreads straight onto the element a slot renders (before
   * the slot attrs). A theme `slotProps` key the instance also sets is left out,
   * so the theme cannot win over the instance.
   */
  props?: object | undefined;
}

export type SlotAttrsResult<TAttrs extends { className?: string | undefined }, TSlot extends string> = Omit<TAttrs, 'className'> & {
  'data-slot': DataSlotName<TSlot>;
  'className': string | undefined;
};

export type SlotAttrsFn<TSlot extends string> = <TAttrs extends { className?: string | undefined } = object>(slot: TSlot, attrs?: TAttrs) => SlotAttrsResult<TAttrs, TSlot>;

/**
 * Returns `slot(name, attrs?)`: the attrs for one slot of a component, with the
 * canonical `data-slot` and `tk-*` class from `base`, then the provider theme
 * and the instance overrides layered on top (see `buildSlotAttrs` for the
 * precedence rules). Call `slot` anywhere in render, including inside loops and
 * conditionals; only the `useSlots` call itself has to sit at the top level.
 *
 * `attrs` is forwarded to `base.getSlotProps(name, attrs)`, so state-driven
 * `data-*` attrs and extra canonical classes go there.
 *
 * ```tsx
 * const slot = useSlots(BadgeBase, theme, props);
 * <span {...slot('label')}>{children}</span>
 * ```
 */
export const useSlots = <TProps, TSlot extends string>(
  base: Pick<ComponentBase<TProps, TSlot>, 'getSlotProps'>,
  theme: UseSlotsTheme<TSlot> | undefined,
  instance: UseSlotsInstance<TSlot> = {},
  options: UseSlotsOptions = {},
): SlotAttrsFn<TSlot> => {
  const { classNames, slotProps } = instance;
  const { className, props } = options;
  const { className: themeClassName, classNames: themeClassNames, slotProps: themeSlotProps } = theme ?? {};

  return useCallback(
    <TAttrs extends { className?: string | undefined } = object>(slot: TSlot, attrs?: TAttrs) =>
      buildSlotAttrs(base.getSlotProps(slot, attrs as { className?: string } | undefined), slot, {
        themeSlotProps,
        themeClassNames,
        themeClassName,
        instanceSlotProps: slotProps,
        instanceClassNames: classNames,
        instanceClassName: className,
        instanceProps: props,
      }) as SlotAttrsResult<TAttrs, TSlot>,
    [base, themeSlotProps, themeClassNames, themeClassName, slotProps, classNames, className, props],
  );
};
