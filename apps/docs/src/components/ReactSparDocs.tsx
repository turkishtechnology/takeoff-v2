import { useColorMode } from '@docusaurus/theme-common';
import { type PropsWithChildren } from 'react';
import { TakeoffSparProvider } from '@takeoff-ui/react-spar';

import { usePreviewDirection } from './PreviewDirection';

// Re-export the whole package so a new component is usable in MDX without
// editing this file. The aggregate `export * from` form keeps the names visible
// to webpack's static export analysis; the older "import the bindings, then
// `export { … }`" pattern hid them, so every MDX that imported a component
// through `@site/src/components/ReactSparDocs` logged an `export '…' was not
// found` warning at build time.
export * from '@takeoff-ui/react-spar';

export function ReactSparDemoRoot({ children }: PropsWithChildren) {
  const { colorMode } = useColorMode();
  // Only passed while the previews are switched to right-to-left: left out,
  // the provider leaves the document's direction alone.
  const direction = usePreviewDirection();

  return (
    <TakeoffSparProvider colorMode={colorMode === 'dark' ? 'dark' : 'light'} dir={direction === 'rtl' ? 'rtl' : undefined}>
      {children}
    </TakeoffSparProvider>
  );
}
