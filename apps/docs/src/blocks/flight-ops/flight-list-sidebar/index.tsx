import type { BlockExample } from '@site/src/components/BlockPreview';
import { FlightListSidebar } from './FlightListSidebar';
import { FlightListSidebarEmpty } from './FlightListSidebarEmpty';
import { FlightListSidebarError } from './FlightListSidebarError';
import { FlightListSidebarLoading } from './FlightListSidebarLoading';
import cssSource from './FlightListSidebar.module.css?raw';
import listSource from './FlightListSidebar.tsx?raw';
import emptySource from './FlightListSidebarEmpty.tsx?raw';
import errorSource from './FlightListSidebarError.tsx?raw';
import loadingSource from './FlightListSidebarLoading.tsx?raw';

const css = { name: 'FlightListSidebar.module.css', code: cssSource };

export const examples: readonly BlockExample[] = [
  { state: 'default', preview: <FlightListSidebar />, files: [{ name: 'FlightListSidebar.tsx', code: listSource }, css] },
  { state: 'loading', preview: <FlightListSidebarLoading />, files: [{ name: 'FlightListSidebarLoading.tsx', code: loadingSource }, css] },
  { state: 'empty', preview: <FlightListSidebarEmpty />, files: [{ name: 'FlightListSidebarEmpty.tsx', code: emptySource }, css] },
  { state: 'error', preview: <FlightListSidebarError />, files: [{ name: 'FlightListSidebarError.tsx', code: errorSource }, css] },
];
