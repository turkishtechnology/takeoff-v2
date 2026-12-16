import type { BlockExample } from '@site/src/components/BlockPreview';
import { FlightProgressHeader } from './FlightProgressHeader';
import { FlightProgressHeaderEmpty } from './FlightProgressHeaderEmpty';
import { FlightProgressHeaderError } from './FlightProgressHeaderError';
import { FlightProgressHeaderLoading } from './FlightProgressHeaderLoading';
import pathSource from './FlightPath.tsx?raw';
import cssSource from './FlightProgressHeader.module.css?raw';
import headerSource from './FlightProgressHeader.tsx?raw';
import emptySource from './FlightProgressHeaderEmpty.tsx?raw';
import errorSource from './FlightProgressHeaderError.tsx?raw';
import loadingSource from './FlightProgressHeaderLoading.tsx?raw';

const css = { name: 'FlightProgressHeader.module.css', code: cssSource };

export const examples: readonly BlockExample[] = [
  {
    state: 'default',
    preview: <FlightProgressHeader />,
    files: [{ name: 'FlightProgressHeader.tsx', code: headerSource }, { name: 'FlightPath.tsx', code: pathSource }, css],
  },
  { state: 'loading', preview: <FlightProgressHeaderLoading />, files: [{ name: 'FlightProgressHeaderLoading.tsx', code: loadingSource }, css] },
  { state: 'empty', preview: <FlightProgressHeaderEmpty />, files: [{ name: 'FlightProgressHeaderEmpty.tsx', code: emptySource }, css] },
  { state: 'error', preview: <FlightProgressHeaderError />, files: [{ name: 'FlightProgressHeaderError.tsx', code: errorSource }, css] },
];
