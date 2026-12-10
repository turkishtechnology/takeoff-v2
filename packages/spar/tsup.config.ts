import { resolve } from 'node:path';
import { defineConfig, type Options } from 'tsup';
import { preserveModules, sourceEntries } from '../../tools/tsup-preserve-modules.mjs';

// JS bundles only. Declarations come from `tsc --emitDeclarationOnly` (one .d.ts
// per source file, which the per-component sub-path `.d.ts` files re-export), and
// postbuild.mjs prepends "use client", generates the sub-path entries and checks
// the ESM output's relative imports.
// Output file names are part of package.json `main` / `module` / `exports`.
const srcDir = resolve('src');
// src/index.ts is published as dist/index.esm.js (package.json `module`/`exports`).
const rename = { index: 'index.esm' };

const shared: Options = {
  target: 'es2020',
  platform: 'neutral',
  dts: false,
  clean: false,
  sourcemap: false,
  // react, react-dom and @floating-ui/react-dom are peer / regular dependencies,
  // which tsup leaves external; react/jsx-runtime is covered by the react prefix.
  esbuildOptions(options) {
    options.jsx = 'automatic';
  },
};

export default defineConfig([
  // ESM: one unminified .js file per source file (the package is `type: module`),
  // so react-spar consumers' bundlers drop every Spar module they don't reach
  // (`sideEffects: false`) and minify the rest themselves. A single minified
  // bundle kept ~all of Spar. See tools/tsup-preserve-modules.mjs.
  {
    ...shared,
    entry: sourceEntries(srcDir, rename),
    format: ['esm'],
    outExtension: () => ({ js: '.js' }),
    splitting: false,
    treeshake: false,
    minify: false,
    esbuildPlugins: [preserveModules({ srcDir, ext: '.js', alias: { '@': srcDir }, rename })],
  },
  // CJS: unchanged single minified bundle.
  {
    ...shared,
    entry: { index: 'src/index.ts' },
    format: ['cjs'],
    outExtension: () => ({ js: '.cjs' }),
    splitting: false,
    treeshake: true,
    minify: true,
    // The previous (rspack) CJS bundle was flagged `__esModule`; rollup's CJS output
    // here is not, so keep the flag for default-import interop of CJS consumers.
    footer: { js: "Object.defineProperty(exports,'__esModule',{value:true});" },
  },
]);
