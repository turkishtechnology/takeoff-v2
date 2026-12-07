import { readFile, writeFile } from 'node:fs/promises';
import { defineConfig } from 'tsup';

// Every export is a client component or hook (context, state, effects). Without
// this directive Next.js App Router treats the bundle as a Server Component
// module and providers/hooks throw at render time. tsup's `banner` can't carry
// it: the treeshake (rollup) pass strips module-level directives, so it is
// prepended after the build, like spar's postbuild.
const USE_CLIENT = '"use client";\n';
const CLIENT_BUNDLES = ['dist/index.mjs', 'dist/index.cjs'];

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  splitting: true,
  treeshake: true,
  clean: true,
  outExtension({ format }) {
    return {
      js: format === 'esm' ? '.mjs' : '.cjs',
    };
  },
  external: ['react', 'react-dom', '@turkish-technology/spar', '@takeoff-design/tokens', '@tanstack/react-table', '@takeoff-icons/react'],
  esbuildOptions(options) {
    options.jsx = 'automatic';
  },
  async onSuccess() {
    for (const file of CLIENT_BUNDLES) {
      const content = await readFile(file, 'utf-8');
      if (!content.startsWith('"use client"')) {
        await writeFile(file, USE_CLIENT + content);
      }
    }
  },
});
