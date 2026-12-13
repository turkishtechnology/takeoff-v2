import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { defineConfig, type Options } from 'tsup';
import { preserveModules, sourceEntries, verifyOutput, writeClientEntry } from '../../tools/tsup-preserve-modules.mjs';

// Every export is a client component or hook (context, state, effects). Without
// this directive Next.js App Router treats the bundle as a Server Component
// module and providers/hooks throw at render time. tsup's `banner` can't carry
// it: the treeshake (rollup) pass strips module-level directives, so it is
// prepended after the build, like spar's postbuild.
const USE_CLIENT = '"use client";\n';
const srcDir = resolve('src');
// src/index.ts is emitted as dist/_barrel.mjs; dist/index.mjs is generated from
// it as the package's single client boundary (see writeClientEntry).
const rename = { index: '_barrel' };

const shared: Options = {
  // `@tiptap/*` is the Editor sub-path's optional peer dependency: never bundled.
  external: ['react', 'react-dom', '@turkish-technology/spar', '@takeoff-design/tokens', '@tanstack/react-table', '@takeoff-icons/react', /^@tiptap\//],
  esbuildOptions(options) {
    options.jsx = 'automatic';
  },
};

export default defineConfig([
  // ESM: one output file per source file, so a consumer's bundler drops every
  // component file the app doesn't import (`sideEffects: false`). A single-file
  // bundle kept ~all of it. dist/index.mjs stays the entry: a "use client"
  // module re-exporting every name from dist/_barrel.mjs.
  // See tools/tsup-preserve-modules.mjs.
  {
    ...shared,
    entry: sourceEntries(srcDir, rename),
    format: ['esm'],
    outExtension: () => ({ js: '.mjs' }),
    dts: { entry: { index: 'src/index.ts' } },
    splitting: false,
    treeshake: false,
    // dist is emptied by the `build` script: the declaration runs below write into it in parallel.
    clean: false,
    esbuildPlugins: [preserveModules({ srcDir, ext: '.mjs', rename })],
    async onSuccess() {
      verifyOutput(resolve('dist'), '.mjs', { directive: 'use client' });
      writeClientEntry(resolve('dist/index.mjs'), resolve('dist/_barrel.mjs'));
      // Sub-path entries (see src/entries): same single client boundary as index.mjs.
      writeClientEntry(resolve('dist/editor.mjs'), resolve('dist/entries/editor.mjs'));
    },
  },
  // CJS: unchanged single bundle (require() consumers can't tree-shake anyway).
  {
    ...shared,
    entry: { index: 'src/index.ts', editor: 'src/entries/editor.ts' },
    format: ['cjs'],
    outExtension: () => ({ js: '.cjs' }),
    dts: false,
    splitting: true,
    treeshake: true,
    clean: false,
    async onSuccess() {
      for (const file of ['dist/index.cjs', 'dist/editor.cjs']) {
        const content = await readFile(file, 'utf-8');
        if (!content.startsWith('"use client"')) {
          await writeFile(file, USE_CLIENT + content);
        }
      }
    },
  },
  // Declarations are built per entry, not together: a shared multi-entry run hoists common types
  // into a hashed chunk (`theme-*.d.ts`) that dist/index.d.ts would import from. Built apart, the
  // root declarations keep their old, self-contained shape; the sub-path carries its own copy of the
  // few shared types it refers to (they are structural, so the two stay compatible).
  ...(['index', 'editor'] as const).flatMap(name => {
    const entry = { [name]: name === 'index' ? 'src/index.ts' : 'src/entries/editor.ts' };
    return [
      ...(name === 'editor' ? [{ ...shared, entry, format: ['esm' as const], dts: { only: true }, clean: false }] : []),
      { ...shared, entry, format: ['cjs' as const], outExtension: () => ({ js: '.cjs' }), dts: { only: true }, clean: false },
    ];
  }),
]);
