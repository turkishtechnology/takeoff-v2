import type { ElementType, ReactNode } from 'react';
import type { PolymorphicProps } from '@turkish-technology/spar';

import type { ClassNamesMap, SlotPropsMap } from '../../core';

/** Segment colour — Figma's six-segment palette. */
export type MeterGroupColor = 'info' | 'success' | 'danger' | 'warning' | 'purple' | 'dark';

/** Axis of the rail. */
export type MeterGroupOrientation = 'horizontal' | 'vertical';

/** Rail thickness: 4, 6 or 8px. */
export type MeterGroupSize = 'small' | 'base' | 'large';

/** Shape drawn before a legend label. */
export type MeterGroupLegendMarker = 'circle' | 'square' | 'line';

/** One value of the group. */
export interface MeterGroupItem {
  /** Name of the value — the segment's accessible name and the legend / card label. */
  label: string;
  /** Amount, out of the root's `max`. Negative or non-finite values count as `0`. */
  value: number;
  /** Segment colour. Defaults by index through `info`, `success`, `danger`, `warning`, `purple`, `dark`. */
  color?: MeterGroupColor;
  /** Status icon shown in the item's value card (e.g. a `Sign`). Takes its colour from `color`. */
  icon?: ReactNode;
}

/** User-facing strings. Templates take `{label}`, `{value}` and `{percent}`. */
export interface MeterGroupLabels {
  /** Default legend item text. @defaultValue '{label} ({percent}%)' */
  legendItem: string;
  /** Each segment's `aria-valuetext`. @defaultValue '{percent}%' */
  valueText: string;
  /** Unit after the number in a value card. @defaultValue '%' */
  cardUnit: string;
}

export type MeterGroupSlot = 'root';
export type MeterGroupRailSlot = 'root' | 'segment';
export type MeterGroupLegendSlot = 'root';
export type MeterGroupLegendItemSlot = 'root' | 'marker';
export type MeterGroupCardsSlot = 'root' | 'card' | 'cardLabel' | 'cardValue' | 'cardUnit' | 'cardIcon';

/**
 * Props owned by takeoff-v2. There is no Spar meter primitive to `Pick` from —
 * the whole surface is wrapper-owned (see the react-enhancement rationale in
 * `base.ts`).
 */
export interface MeterGroupOwnProps {
  /** The values, in rail order. */
  value?: MeterGroupItem[];
  /**
   * Amount that fills the whole rail. Non-finite values and values at or
   * below `0` fall back to `100`.
   * @defaultValue 100
   */
  max?: number;
  /**
   * Axis of the rail. A vertical group lays its parts out in a row, so give
   * the root a height.
   * @defaultValue 'horizontal'
   */
  orientation?: MeterGroupOrientation;
  /**
   * Rail thickness: `small` 4px, `base` 6px, `large` 8px.
   * @defaultValue 'base'
   */
  size?: MeterGroupSize;
  /** Per-key overrides of the user-facing strings, merged over provider `defaultProps.labels`. */
  labels?: Partial<MeterGroupLabels>;
  /**
   * Anatomy — `MeterGroup.Rail` with `MeterGroup.Legend` or `MeterGroup.Cards`
   * before or after it. When omitted, renders `MeterGroup.Legend` then
   * `MeterGroup.Rail` (the rail first when vertical, so the legend sits to
   * its right).
   */
  children?: ReactNode;
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<MeterGroupSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<MeterGroupSlot>;
}

/**
 * Public props for the MeterGroup root — a `role="group"` (named by
 * `aria-label`, default `Meter group`) whose rail segments are each a
 * `role="meter"`.
 */
export type MeterGroupProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, MeterGroupOwnProps>;

export interface MeterGroupRailOwnProps {
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<MeterGroupRailSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<MeterGroupRailSlot>;
}

/** Public props for `MeterGroup.Rail` — the bar; renders one `role="meter"` segment per item. */
export type MeterGroupRailProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, MeterGroupRailOwnProps>;

export interface MeterGroupLegendOwnProps {
  /**
   * Layout of the items. Defaults to the root's `orientation`, or
   * `'horizontal'` outside a `MeterGroup`.
   */
  orientation?: MeterGroupOrientation;
  /**
   * Marker of the default items (the ones rendered from the root's `value`).
   * @defaultValue 'circle'
   */
  marker?: MeterGroupLegendMarker;
  /**
   * Custom items (`MeterGroup.LegendItem`). When omitted inside a
   * `MeterGroup`, renders one item per value.
   */
  children?: ReactNode;
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<MeterGroupLegendSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<MeterGroupLegendSlot>;
}

/**
 * Public props for `MeterGroup.Legend` — a list of colour keys. Inside a
 * `MeterGroup` it is `aria-hidden` (the meters carry the same text); outside
 * one it is a plain readable list.
 */
export type MeterGroupLegendProps<T extends ElementType = 'ul'> = PolymorphicProps<'ul', T, MeterGroupLegendOwnProps>;

export interface MeterGroupLegendItemOwnProps {
  /**
   * Marker colour.
   * @defaultValue 'info'
   */
  color?: MeterGroupColor;
  /**
   * Marker shape.
   * @defaultValue 'circle'
   */
  marker?: MeterGroupLegendMarker;
  /** Icon drawn instead of the marker shape, in the marker colour. */
  icon?: ReactNode;
  /** Label text. */
  children?: ReactNode;
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<MeterGroupLegendItemSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<MeterGroupLegendItemSlot>;
}

/** Public props for `MeterGroup.LegendItem` — a marker and a label. */
export type MeterGroupLegendItemProps<T extends ElementType = 'li'> = PolymorphicProps<'li', T, MeterGroupLegendItemOwnProps>;

export interface MeterGroupCardsOwnProps {
  /** Per-slot class name overrides. */
  classNames?: ClassNamesMap<MeterGroupCardsSlot>;
  /** Per-slot HTML attribute overrides. */
  slotProps?: SlotPropsMap<MeterGroupCardsSlot>;
}

/**
 * Public props for `MeterGroup.Cards` — one value card per item (label,
 * percentage, status icon). `aria-hidden`: the meters carry the same text.
 */
export type MeterGroupCardsProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, MeterGroupCardsOwnProps>;

declare module '../../core/theme' {
  interface ComponentThemeRegistry {
    MeterGroup: import('../../core').ComponentThemeConfig<MeterGroupProps, MeterGroupSlot>;
    MeterGroupRail: import('../../core').ComponentThemeConfig<MeterGroupRailProps, MeterGroupRailSlot>;
    MeterGroupLegend: import('../../core').ComponentThemeConfig<MeterGroupLegendProps, MeterGroupLegendSlot>;
    MeterGroupLegendItem: import('../../core').ComponentThemeConfig<MeterGroupLegendItemProps, MeterGroupLegendItemSlot>;
    MeterGroupCards: import('../../core').ComponentThemeConfig<MeterGroupCardsProps, MeterGroupCardsSlot>;
  }
}
