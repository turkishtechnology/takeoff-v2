import { defineConfig } from 'tsup';

// JS bundles only. Declarations come from `tsc --emitDeclarationOnly` (one .d.ts
// per source file, which the per-component sub-path `.d.ts` files re-export), and
// postbuild.mjs prepends "use client" and generates the sub-path entries.
// Output file names are part of package.json `main` / `module` / `exports`.
export default defineConfig({
  entry: { index: 'src/index.ts' },
  format: ['esm', 'cjs'],
  target: 'es2020',
  platform: 'neutral',
  dts: false,
  clean: false,
  splitting: false,
  treeshake: true,
  minify: true,
  sourcemap: false,
  outExtension({ format }) {
    return { js: format === 'esm' ? '.esm.js' : '.cjs' };
  },
  // The previous (rspack) CJS bundle was flagged `__esModule`; rollup's CJS output
  // here is not, so keep the flag for default-import interop of CJS consumers.
  footer: ({ format }) => (format === 'cjs' ? { js: "Object.defineProperty(exports,'__esModule',{value:true});" } : {}),
  // react, react-dom and @floating-ui/react-dom are peer / regular dependencies,
  // which tsup leaves external; react/jsx-runtime is covered by the react prefix.
  esbuildOptions(options) {
    options.jsx = 'automatic';
  },
});
