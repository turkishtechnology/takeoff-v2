import { MeterGroup as MeterGroupRoot } from './MeterGroup';
import { MeterGroupCards } from './MeterGroupCards';
import { MeterGroupLegend } from './MeterGroupLegend';
import { MeterGroupLegendItem } from './MeterGroupLegendItem';
import { MeterGroupRail } from './MeterGroupRail';

const MeterGroup = Object.assign(MeterGroupRoot, {
  Rail: MeterGroupRail,
  Legend: MeterGroupLegend,
  LegendItem: MeterGroupLegendItem,
  Cards: MeterGroupCards,
});

export { MeterGroup };

export type {
  MeterGroupCardsProps,
  MeterGroupCardsSlot,
  MeterGroupColor,
  MeterGroupItem,
  MeterGroupLabels,
  MeterGroupLegendItemProps,
  MeterGroupLegendItemSlot,
  MeterGroupLegendMarker,
  MeterGroupLegendProps,
  MeterGroupLegendSlot,
  MeterGroupOrientation,
  MeterGroupProps,
  MeterGroupRailProps,
  MeterGroupRailSlot,
  MeterGroupSize,
  MeterGroupSlot,
} from './types';
