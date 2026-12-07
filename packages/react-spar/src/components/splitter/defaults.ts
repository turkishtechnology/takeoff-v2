import type { Orientation } from '@turkish-technology/spar';

import type { SplitterLabels, SplitterType } from './types';

export const DEFAULT_ORIENTATION: Orientation = 'horizontal';
export const DEFAULT_TYPE: SplitterType = 'basic';

// Every user-facing string Splitter renders, for assistive technology.
export const DEFAULT_LABELS: SplitterLabels = {
  handle: 'Resize panels',
  collapsePrevious: 'Collapse previous panel',
  expandPrevious: 'Expand previous panel',
  collapseNext: 'Collapse next panel',
  expandNext: 'Expand next panel',
};
