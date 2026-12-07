#!/usr/bin/env node
// Renders the bundle-size report for CI from `size-limit --json` output.
//
//   node tools/size-report.mjs [--check] <head.json>... [--base <base.json>...]
//
// Every file is one package's `size-limit --json` result (an array of
// { name, passed, size, sizeLimit }). Prints a Markdown table to stdout:
// current gzip size, the diff against the base when --base files are given,
// and the limit. With --check it prints nothing and exits 1 when any entry is
// over its limit (or a head file holds an error instead of results).
import { readFileSync } from 'node:fs';

const MARKER = '<!-- size-report -->';
const args = process.argv.slice(2);
const check = args.includes('--check');
const baseAt = args.indexOf('--base');
const headFiles = args.filter((a, i) => !a.startsWith('--') && (baseAt === -1 || i < baseAt));
const baseFiles = baseAt === -1 ? [] : args.slice(baseAt + 1);

function load(files) {
  const rows = new Map();
  let broken = false;
  for (const file of files) {
    let data;
    try {
      data = JSON.parse(readFileSync(file, 'utf8'));
    } catch {
      broken = true;
      continue;
    }
    if (!Array.isArray(data)) {
      broken = true;
      continue;
    }
    for (const row of data) rows.set(row.name, row);
  }
  return { rows, broken };
}

const head = load(headFiles);
const base = load(baseFiles);
const over = [...head.rows.values()].filter(r => !r.passed);

if (check) {
  if (head.broken) console.error('::error::size-limit produced no readable result');
  for (const r of over) {
    console.error(`::error::${r.name}: ${kb(r.size)} is over the ${kb(r.sizeLimit)} limit`);
  }
  process.exit(head.broken || over.length ? 1 : 0);
}

function kb(bytes) {
  return `${(bytes / 1000).toFixed(2)} kB`;
}

function diff(now, before) {
  if (before === undefined) return 'new';
  const d = now - before;
  if (d === 0) return '±0';
  const pct = before ? ` (${d > 0 ? '+' : ''}${((d / before) * 100).toFixed(1)}%)` : '';
  return `${d > 0 ? '+' : '−'}${(Math.abs(d) / 1000).toFixed(2)} kB${pct}`;
}

const hasBase = baseFiles.length > 0 && !base.broken;
const lines = [MARKER, '### Bundle size', ''];
lines.push(hasBase ? '| Entry | Size (gzip) | vs base | Limit |' : '| Entry | Size (gzip) | Limit |');
lines.push(hasBase ? '| --- | ---: | ---: | ---: |' : '| --- | ---: | ---: |');
for (const r of head.rows.values()) {
  const status = r.passed ? '' : ' ❌';
  const cells = [r.name, kb(r.size)];
  if (hasBase) cells.push(diff(r.size, base.rows.get(r.name)?.size));
  cells.push(`${kb(r.sizeLimit)}${status}`);
  lines.push(`| ${cells.join(' | ')} |`);
}
lines.push('');
if (over.length) lines.push(`**${over.length} entry over its limit.** Reduce the size, or raise the limit in the package's \`.size-limit.json\` on purpose.`, '');
if (!hasBase) lines.push('_No base comparison: no package files changed, or the base could not be measured._', '');
lines.push('<sub>Minified + gzipped, bundled with dependencies (size-limit). Limits fail CI; diffs are informational.</sub>');
console.log(lines.join('\n'));
