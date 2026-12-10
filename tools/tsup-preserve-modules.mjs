// Per-file ("preserve modules") ESM output for tsup.
//
// Why: a library shipped as ONE ESM file can't be tree-shaken well. Bundlers
// drop unused *modules* cheaply (package.json `sideEffects: false`), but inside
// a single module they must prove every top-level statement is side-effect free,
// and statements like `Button.displayName = 'Button'`, `Ns.Part = Part` or an
// un-annotated `createContext()` call keep almost everything alive. Emitting one
// output file per source file lets the consumer's bundler skip whole files.
//
// How: every non-test source file is an entry point, and this esbuild plugin
// turns each import of another source file into an external import of that
// file's output (`./Button.mjs`, `../../core/index.mjs`), so each output holds
// exactly one source module. Module identity is the same as in the source tree:
// a context is still created once, in the one file that defines it.
//
// `verifyOutput` checks afterwards that every relative import in the output
// points at a file that exists, so a missed entry fails the build instead of
// shipping a broken import.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';

const SOURCE_EXTENSIONS = ['.ts', '.tsx'];

/** Source files that are not shipped: tests, test helpers, mocks, stories. */
const IGNORED = [/\.test\.tsx?$/, /\.test-helpers\.tsx?$/, /\.stories\.tsx?$/, /(^|\/)__tests__\//, /(^|\/)__mocks__\//, /(^|\/)test-setup\.ts$/, /(^|\/)test-utils\.tsx?$/];

/**
 * Every shipped source file under `srcDir`, as tsup entries keyed by their
 * output name (path relative to `srcDir`, without extension).
 * @param {string} srcDir absolute path
 * @param {Record<string, string>} [rename] output-name overrides, e.g. { index: 'index.esm' }
 */
export function sourceEntries(srcDir, rename = {}) {
  const entries = {};
  const walk = dir => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (SOURCE_EXTENSIONS.includes(extname(name)) && !name.endsWith('.d.ts')) {
        const rel = relative(srcDir, full).split('\\').join('/');
        if (IGNORED.some(re => re.test(rel))) continue;
        const key = rel.slice(0, -extname(rel).length);
        entries[rename[key] ?? key] = full;
      }
    }
  };
  walk(srcDir);
  return entries;
}

function resolveSource(base) {
  for (const ext of SOURCE_EXTENSIONS) if (existsSync(base + ext)) return base + ext;
  if (existsSync(base) && statSync(base).isDirectory()) {
    for (const ext of SOURCE_EXTENSIONS) {
      const index = join(base, 'index' + ext);
      if (existsSync(index)) return index;
    }
  }
  return null;
}

/**
 * esbuild plugin: imports of other source files become external imports of
 * their per-file outputs.
 * @param {{ srcDir: string, ext: string, alias?: Record<string, string>, rename?: Record<string, string> }} options
 *   srcDir: absolute source root; ext: output extension ('.mjs' / '.js');
 *   alias: tsconfig-style path aliases (e.g. { '@': srcDir }); rename: as in sourceEntries.
 */
export function preserveModules({ srcDir, ext, alias = {}, rename = {} }) {
  const outName = file => {
    const key = relative(srcDir, file)
      .split('\\')
      .join('/')
      .replace(/\.tsx?$/, '');
    return rename[key] ?? key;
  };
  return {
    name: 'preserve-modules',
    setup(build) {
      build.onResolve({ filter: /.*/ }, args => {
        if (args.kind === 'entry-point') return undefined;
        let base;
        if (args.path.startsWith('.')) {
          base = resolve(args.resolveDir, args.path);
        } else {
          const prefix = Object.keys(alias).find(a => args.path === a || args.path.startsWith(a + '/'));
          if (!prefix) return undefined;
          base = resolve(alias[prefix], args.path.slice(prefix.length + 1));
        }
        const file = resolveSource(base);
        if (!file || relative(srcDir, file).startsWith('..')) return undefined;
        let spec =
          relative(dirname(outName(args.importer)), outName(file))
            .split('\\')
            .join('/') + ext;
        if (!spec.startsWith('.')) spec = './' + spec;
        return { path: spec, external: true };
      });
    },
  };
}

function outputFiles(dir, ext) {
  const files = [];
  const walk = d => {
    for (const name of readdirSync(d)) {
      const full = join(d, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (name.endsWith(ext)) files.push(full);
    }
  };
  walk(dir);
  return files;
}

const RELATIVE_SPECIFIER = /(?:\bfrom\s*|\bimport\s*\(?\s*)["'](\.{1,2}\/[^"']+)["']/g;

/**
 * Post-build: fail on any relative import that points at a missing file, and
 * prepend a directive (e.g. "use client") to every output file except pure
 * `export *` barrels, where Next.js rejects the directive ("export * is not
 * supported in a client boundary"); the modules they re-export carry it.
 * @param {string} outDir
 * @param {string} ext
 * @param {{ directive?: string }} [options]
 */
export function verifyOutput(outDir, ext, { directive } = {}) {
  const files = outputFiles(outDir, ext);
  const broken = [];
  for (const file of files) {
    let code = readFileSync(file, 'utf8');
    for (const [, spec] of code.matchAll(RELATIVE_SPECIFIER)) {
      if (!existsSync(resolve(dirname(file), spec))) broken.push(`${relative(outDir, file)} -> ${spec}`);
    }
    if (directive && !/^\s*export \* from/m.test(code) && !code.startsWith(`"${directive}"`)) {
      code = `"${directive}";\n` + code;
      writeFileSync(file, code);
    }
  }
  if (broken.length) throw new Error(`preserve-modules: unresolved imports in output:\n  ${broken.join('\n  ')}`);
  return files.length;
}

const EXPORT_LIST = /^export\s*\{([^}]*)\}/gm;
const EXPORT_STAR = /^export\s*\*\s*from\s*["']([^"']+)["']/gm;

/** Value export names of an output module, following its `export *` re-exports. */
function exportNames(file, seen = new Set()) {
  if (seen.has(file)) return new Set();
  seen.add(file);
  const code = readFileSync(file, 'utf8');
  const names = new Set();
  for (const [, list] of code.matchAll(EXPORT_LIST)) {
    for (const part of list.split(',')) {
      const name = part
        .trim()
        .split(/\s+as\s+/)
        .pop();
      if (name) names.add(name);
    }
  }
  for (const [, spec] of code.matchAll(EXPORT_STAR)) {
    if (!spec.startsWith('.')) throw new Error(`preserve-modules: can't list the names of export * from "${spec}" in ${file}`);
    for (const name of exportNames(resolve(dirname(file), spec), seen)) if (name !== 'default') names.add(name);
  }
  return names;
}

/**
 * Write `entryFile` as ONE client boundary: `"use client"` plus a named
 * re-export of every value that `barrelFile` (an `export *` barrel) exposes.
 *
 * Next.js puts every client module that a server component's import graph
 * reaches into the client bundle. A plain barrel over N `"use client"` modules
 * therefore ships all N, even with `sideEffects: false`. With the boundary at
 * the package entry, Next records which names the app imports and the client
 * build tree-shakes the rest. `export *` is not allowed in a client boundary,
 * hence the explicit names.
 * @param {string} entryFile absolute path of the file to write
 * @param {string} barrelFile absolute path of the barrel it re-exports
 * @returns {string[]} the exported names
 */
export function writeClientEntry(entryFile, barrelFile) {
  const names = [...exportNames(barrelFile)].sort();
  if (names.length === 0) throw new Error(`preserve-modules: no exports found in ${barrelFile}`);
  let spec = relative(dirname(entryFile), barrelFile).split('\\').join('/');
  if (!spec.startsWith('.')) spec = './' + spec;
  writeFileSync(entryFile, `"use client";\nexport {\n  ${names.join(',\n  ')}\n} from "${spec}";\n`);
  return names;
}
