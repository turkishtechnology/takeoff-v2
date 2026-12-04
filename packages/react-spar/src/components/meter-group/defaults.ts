import type { MeterGroupColor, MeterGroupLabels, MeterGroupLegendMarker, MeterGroupOrientation, MeterGroupSize } from './types';

export const DEFAULT_MAX = 100;
export const DEFAULT_ORIENTATION: MeterGroupOrientation = 'horizontal';
export const DEFAULT_SIZE: MeterGroupSize = 'base';
export const DEFAULT_MARKER: MeterGroupLegendMarker = 'circle';
export const DEFAULT_ARIA_LABEL = 'Meter group';

// Figma's six-segment order; items without a colour take the next one.
export const COLOR_SEQUENCE: readonly MeterGroupColor[] = ['info', 'success', 'danger', 'warning', 'purple', 'dark'];

export const DEFAULT_LABELS: MeterGroupLabels = {
  legendItem: '{label} ({percent}%)',
  valueText: '{percent}%',
  cardUnit: '%',
};
