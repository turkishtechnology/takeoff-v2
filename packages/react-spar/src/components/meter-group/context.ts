import { createContext, useContext, type ReactNode } from 'react';

import type { MeterGroupColor, MeterGroupLabels, MeterGroupOrientation } from './types';

/** An item after normalisation: safe numbers, a colour and its share of the rail. */
export interface ResolvedMeterGroupItem {
  label: string;
  value: number;
  color: MeterGroupColor;
  icon?: ReactNode;
  /** `value / max × 100`, rounded — the shown percentage. */
  percent: number;
  /** Share of the rail in percent, cut so the segments never pass `max`. */
  size: number;
}

export interface MeterGroupContextValue {
  items: ResolvedMeterGroupItem[];
  max: number;
  orientation: MeterGroupOrientation;
  labels: MeterGroupLabels;
}

// A plain (nullable) context instead of createSafeContext: Legend and
// LegendItem render outside a MeterGroup too, so they read it optionally.
const MeterGroupContext = createContext<MeterGroupContextValue | null>(null);
MeterGroupContext.displayName = 'MeterGroupProvider';

export const MeterGroupProvider = MeterGroupContext.Provider;

export const useOptionalMeterGroupContext = () => useContext(MeterGroupContext);

export const useMeterGroupContext = (consumerName: string): MeterGroupContextValue => {
  const context = useContext(MeterGroupContext);
  if (context === null) throw new Error(`${consumerName} must be used within MeterGroupProvider`);
  return context;
};

/** The `{label}` / `{value}` / `{percent}` values a label template can use. */
export const templateValues = ({ label, value, percent }: ResolvedMeterGroupItem) => ({ label, value, percent });
