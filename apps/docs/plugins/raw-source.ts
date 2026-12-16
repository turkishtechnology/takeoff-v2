import type { Plugin } from '@docusaurus/types';

const RAW_QUERY = /^\?raw$/;

/**
 * Lets the docs import a file's text with a `?raw` suffix, e.g.
 * `import source from './Block.tsx?raw'`. Blocks use it to show the exact file
 * the preview renders, so the copied source cannot drift from it.
 *
 * The rules already registered (babel for .tsx, css-loader, …) are told to skip
 * `?raw` requests; otherwise they would transform the file before it is read.
 */
export default function rawSourcePlugin(): Plugin {
  return {
    name: 'raw-source-plugin',
    configureWebpack(config) {
      for (const rule of config.module?.rules ?? []) {
        if (rule && typeof rule === 'object' && !rule.resourceQuery) {
          rule.resourceQuery = { not: [RAW_QUERY] };
        }
      }

      return { module: { rules: [{ resourceQuery: RAW_QUERY, type: 'asset/source' }] } };
    },
  };
}
