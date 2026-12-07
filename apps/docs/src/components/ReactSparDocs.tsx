import { useColorMode } from '@docusaurus/theme-common';
import { type PropsWithChildren } from 'react';
import { TakeoffSparProvider } from '@takeoff-ui/react-spar';

// Re-export the whole package so a new component is usable in MDX without
// editing this file. The aggregate `export * from` form keeps the names visible
// to webpack's static export analysis; the older "import the bindings, then
// `export { … }`" pattern hid them, so every MDX that imported a component
// through `@site/src/components/ReactSparDocs` logged an `export '…' was not
// found` warning at build time.
export * from '@takeoff-ui/react-spar';

export function ReactSparDemoRoot({ children }: PropsWithChildren) {
  const { colorMode } = useColorMode();

  return <TakeoffSparProvider colorMode={colorMode === 'dark' ? 'dark' : 'light'}>{children}</TakeoffSparProvider>;
}
