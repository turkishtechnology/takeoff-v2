import { createComponentBase } from '../../core';

import type { MeterGroupCardsProps, MeterGroupLegendItemProps, MeterGroupLegendProps, MeterGroupProps, MeterGroupRailProps } from './types';

// @archetype react-enhancement — Spar ships no meter primitive and the group
// is display only (no state, keyboard or focus), the Progress precedent. The
// wrapper owns the value → segment math and the group/meter ARIA. If a Spar
// meter primitive lands upstream, these parts must migrate to Inherited in
// the same release (composition-archetype rule 3).
export const MeterGroupBase = createComponentBase<MeterGroupProps, 'root'>({
  name: 'MeterGroup',
  slots: ['root'] as const,
  classes: { root: 'tk-meter-group' },
});

// @archetype react-enhancement — no upstream part; the bar. Each internal
// 'segment' slot is a role="meter" sized by an inline custom property.
export const MeterGroupRailBase = createComponentBase<MeterGroupRailProps, 'root' | 'segment'>({
  name: 'MeterGroupRail',
  slots: ['root', 'segment'] as const,
  classes: { root: 'tk-meter-group-rail', segment: 'tk-meter-group-segment' },
});

// @archetype react-enhancement — no upstream part; the colour-key list. Reads
// the root through an optional context so it also renders on its own.
export const MeterGroupLegendBase = createComponentBase<MeterGroupLegendProps, 'root'>({
  name: 'MeterGroupLegend',
  slots: ['root'] as const,
  classes: { root: 'tk-meter-group-legend' },
});

// @archetype react-enhancement — no upstream part; a marker ('marker' slot)
// and a label.
export const MeterGroupLegendItemBase = createComponentBase<MeterGroupLegendItemProps, 'root' | 'marker'>({
  name: 'MeterGroupLegendItem',
  slots: ['root', 'marker'] as const,
  classes: { root: 'tk-meter-group-legend-item', marker: 'tk-meter-group-legend-marker' },
});

// @archetype react-enhancement — no upstream part; the value cards. Every
// node inside a card is an internal slot.
export const MeterGroupCardsBase = createComponentBase<MeterGroupCardsProps, 'root' | 'card' | 'cardLabel' | 'cardValue' | 'cardUnit' | 'cardIcon'>({
  name: 'MeterGroupCards',
  slots: ['root', 'card', 'cardLabel', 'cardValue', 'cardUnit', 'cardIcon'] as const,
  classes: {
    root: 'tk-meter-group-cards',
    card: 'tk-meter-group-card',
    cardLabel: 'tk-meter-group-card-label',
    cardValue: 'tk-meter-group-card-value',
    cardUnit: 'tk-meter-group-card-unit',
    cardIcon: 'tk-meter-group-card-icon',
  },
});
