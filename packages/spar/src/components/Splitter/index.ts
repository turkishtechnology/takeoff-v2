import { Splitter as SplitterRoot } from './Splitter';
import { SplitterPanel } from './SplitterPanel';
import { SplitterHandle } from './SplitterHandle';
import { SplitterSeparator } from './SplitterSeparator';
import { SplitterCollapseTrigger } from './SplitterCollapseTrigger';
export { useSplitterHandleContext } from './hooks';

const Splitter = SplitterRoot as typeof SplitterRoot & {
  Root: typeof SplitterRoot;
  Panel: typeof SplitterPanel;
  Handle: typeof SplitterHandle;
  Separator: typeof SplitterSeparator;
  CollapseTrigger: typeof SplitterCollapseTrigger;
};

Splitter.Root = SplitterRoot;
Splitter.Panel = SplitterPanel;
Splitter.Handle = SplitterHandle;
Splitter.Separator = SplitterSeparator;
Splitter.CollapseTrigger = SplitterCollapseTrigger;

export { Splitter, SplitterRoot, SplitterPanel, SplitterHandle, SplitterSeparator, SplitterCollapseTrigger };

export type {
  SplitterProps,
  SplitterPanelProps,
  SplitterHandleProps,
  SplitterSeparatorProps,
  SplitterCollapseTriggerProps,
  SplitterCollapseTriggerRenderProps,
  SplitterCollapseAction,
  SplitterCollapseDirection,
  SplitterHandleContextValue,
  SplitterPanelConstraints,
} from './types';
