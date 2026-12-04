import { Splitter as SplitterRoot } from './Splitter';
import { SplitterHandle } from './SplitterHandle';
import { SplitterPanel } from './SplitterPanel';

const Splitter = Object.assign(SplitterRoot, {
  Panel: SplitterPanel,
  Handle: SplitterHandle,
});

export { Splitter };

export type { SplitterHandleProps, SplitterLabels, SplitterPanelProps, SplitterProps, SplitterType } from './types';
