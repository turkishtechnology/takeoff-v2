import type { BlockExample } from '@site/src/components/BlockPreview';
import { TurnaroundPanel } from './TurnaroundPanel';
import { TurnaroundPanelEmpty } from './TurnaroundPanelEmpty';
import { TurnaroundPanelError } from './TurnaroundPanelError';
import { TurnaroundPanelLoading } from './TurnaroundPanelLoading';
import cssSource from './TurnaroundPanel.module.css?raw';
import panelSource from './TurnaroundPanel.tsx?raw';
import emptySource from './TurnaroundPanelEmpty.tsx?raw';
import errorSource from './TurnaroundPanelError.tsx?raw';
import loadingSource from './TurnaroundPanelLoading.tsx?raw';

const css = { name: 'TurnaroundPanel.module.css', code: cssSource };

export const examples: readonly BlockExample[] = [
  { state: 'default', preview: <TurnaroundPanel />, files: [{ name: 'TurnaroundPanel.tsx', code: panelSource }, css] },
  { state: 'loading', preview: <TurnaroundPanelLoading />, files: [{ name: 'TurnaroundPanelLoading.tsx', code: loadingSource }, css] },
  { state: 'empty', preview: <TurnaroundPanelEmpty />, files: [{ name: 'TurnaroundPanelEmpty.tsx', code: emptySource }, css] },
  { state: 'error', preview: <TurnaroundPanelError />, files: [{ name: 'TurnaroundPanelError.tsx', code: errorSource }, css] },
];
