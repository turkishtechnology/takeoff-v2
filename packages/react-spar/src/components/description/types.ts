import type { ElementType, ReactNode } from 'react';
import type { PolymorphicProps } from '@turkish-technology/spar';

import type { ClassNamesMap, SlotPropsMap } from '../../core';

/**
 * Body layout. `'aligned'` lines the values of every row up in one column;
 * `'unaligned'` puts each value right after its label.
 */
export type DescriptionType = 'aligned' | 'unaligned';

/** Number of columns the items flow into, row by row. */
export type DescriptionColumns = 1 | 2 | 3 | 4;

/**
 * Item axis. `'horizontal'` puts the value beside its label; `'vertical'`
 * stacks it under the label.
 */
export type DescriptionOrientation = 'horizontal' | 'vertical';

export type DescriptionSlot = 'root';
export type DescriptionItemSlot = 'root';
export type DescriptionLabelSlot = 'root' | 'icon' | 'separator';
export type DescriptionValueSlot = 'root';

/**
 * Props owned by takeoff-v2. There is no Spar description primitive to `Pick`
 * from — the whole surface is wrapper-owned (see the react-enhancement
 * rationale in `base.ts`).
 */
export interface DescriptionOwnProps {
  /**
   * Body layout: `aligned` values share one start line, `unaligned` values
   * follow their label.
   * @defaultValue 'unaligned'
   */
  type?: DescriptionType;
  /**
   * Number of columns. Above 1, items take the whole row once the list is
   * narrower than 32rem.
   * @defaultValue 1
   */
  columns?: DescriptionColumns;
  /**
   * Default item axis; `Description.Item` can override it.
   * @defaultValue 'horizontal'
   */
  orientation?: DescriptionOrientation;
  /**
   * Text rendered after every label. An empty string renders no separator.
   * @defaultValue ':'
   */
  separator?: string;
  /** List content — `Description.Item` elements. */
  children?: ReactNode;
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<DescriptionSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<DescriptionSlot>;
}

/**
 * Public props for the Description root, a `<dl>` of label/value pairs.
 *
 * Overriding `as` on the root leaves the parts rendering `div` / `dt` / `dd` —
 * override theirs in tandem to keep the markup valid.
 */
export type DescriptionProps<T extends ElementType = 'dl'> = PolymorphicProps<'dl', T, DescriptionOwnProps>;

export interface DescriptionItemOwnProps {
  /**
   * Item axis. Defaults to the root's `orientation`.
   * @defaultValue 'horizontal'
   */
  orientation?: DescriptionOrientation;
  /** One `Description.Label` followed by one `Description.Value`. */
  children?: ReactNode;
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<DescriptionItemSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<DescriptionItemSlot>;
}

export type DescriptionItemProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, DescriptionItemOwnProps>;

export interface DescriptionLabelOwnProps {
  /**
   * Leading icon, rendered before the label text inside a decorative,
   * `aria-hidden` wrapper.
   */
  icon?: ReactNode;
  /** Label text. */
  children?: ReactNode;
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<DescriptionLabelSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<DescriptionLabelSlot>;
}

export type DescriptionLabelProps<T extends ElementType = 'dt'> = PolymorphicProps<'dt', T, DescriptionLabelOwnProps>;

export interface DescriptionValueOwnProps {
  /** Value content — text, a link, a badge, a copy button. */
  children?: ReactNode;
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<DescriptionValueSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<DescriptionValueSlot>;
}

export type DescriptionValueProps<T extends ElementType = 'dd'> = PolymorphicProps<'dd', T, DescriptionValueOwnProps>;

declare module '../../core/theme' {
  interface ComponentThemeRegistry {
    Description: import('../../core').ComponentThemeConfig<DescriptionProps>;
    DescriptionItem: import('../../core').ComponentThemeConfig<DescriptionItemProps>;
    DescriptionLabel: import('../../core').ComponentThemeConfig<DescriptionLabelProps, DescriptionLabelSlot>;
    DescriptionValue: import('../../core').ComponentThemeConfig<DescriptionValueProps>;
  }
}
