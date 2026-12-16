#!/usr/bin/env node
/* eslint-disable no-console */
/* global process, console */
/**
 * Doc page translations for the non-English docs languages.
 *
 * A translated page is not kept as a hand-edited copy of the English MDX: code
 * examples, imports and the generated API tables would drift from the English
 * page. Instead only the prose is translated, segment by segment, in
 *
 *   apps/docs/translations/<locale>/<plugin>/<page path>.json
 *
 * and the localized MDX Docusaurus reads is generated from the current English
 * page on every build:
 *
 *   apps/docs/i18n/<locale>/<plugin>/current/<page path>   (gitignored)
 *
 * A segment is a block of prose between blank lines (paragraph, heading, list,
 * table, admonition line) or the frontmatter title / description /
 * sidebar_label. Imports, exports, code fences, JSX blocks, MDX comments and
 * the generated API tables are copied verbatim. Each segment is stored under a
 * hash of its English text: when the English text changes, the old
 * translation no longer matches and the page shows that segment in English
 * until it is translated again (`status` lists those).
 *
 * Headings get an explicit `{#id}` with the English anchor, so in-page links
 * and links from other pages work in every language.
 *
 *   node scripts/i18n-pages.mjs gen                 # write the localized MDX (prebuild/predev)
 *   node scripts/i18n-pages.mjs extract <locale>    # add new/changed segments to the JSON files (translation: null)
 *   node scripts/i18n-pages.mjs status [--strict]   # translated / missing / invalid per locale
 *   node scripts/i18n-pages.mjs check <locale> <json file>...   # list the invalid segments of some files
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TRANSLATIONS_DIR = join(SITE_DIR, 'translations');
const LOCALES = ['tr', 'de', 'fr', 'ar'];

// English content folder → Docusaurus i18n plugin folder (see docusaurus.config.ts).
const PLUGINS = [
  { source: 'docs', plugin: 'docusaurus-plugin-content-docs' },
  { source: 'headless', plugin: 'docusaurus-plugin-content-docs-headless' },
  { source: 'icons', plugin: 'docusaurus-plugin-content-docs-icons' },
  { source: 'blocks', plugin: 'docusaurus-plugin-content-docs-blocks' },
];

// The same slugger Docusaurus uses for heading anchors.
const docusaurusRequire = createRequire(createRequire(join(SITE_DIR, 'package.json')).resolve('@docusaurus/core/package.json'));
const { createSlugger } = docusaurusRequire('@docusaurus/utils');

const hash = text => createHash('sha1').update(text).digest('hex').slice(0, 12);

function walk(dir) {
  return readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return walk(path);
    return /\.mdx?$/u.test(name) ? [path] : [];
  });
}

function countBackticks(line) {
  return (line.match(/`/gu) ?? []).length;
}

const FRONTMATTER_KEYS = new Set(['title', 'description', 'sidebar_label']);

function unquoteYaml(value) {
  const trimmed = value.trim();
  if (trimmed.startsWith('"')) return JSON.parse(trimmed);
  if (trimmed.startsWith("'")) return trimmed.slice(1, -1).replace(/''/gu, "'");
  return trimmed;
}

/**
 * Splits a page into parts: `{ kind: 'raw', text }` copied as is, and
 * `{ kind: 'prose' | 'frontmatter', key?, text }` translatable segments.
 */
export function parsePage(source) {
  const lines = source.split('\n');
  const parts = [];
  let i = 0;

  if (lines[0] === '---') {
    let end = lines.indexOf('---', 1);
    if (end === -1) end = 0;
    let j = 1;
    parts.push({ kind: 'raw', text: '---' });
    while (j < end) {
      const match = /^([A-Za-z_]+):(.*)$/u.exec(lines[j]);
      let k = j + 1;
      while (k < end && /^\s+\S/u.test(lines[k])) k += 1;
      if (match && FRONTMATTER_KEYS.has(match[1])) {
        const value = unquoteYaml([match[2], ...lines.slice(j + 1, k)].map(l => l.trim()).join(' '));
        parts.push({ kind: 'frontmatter', key: match[1], text: value });
      } else {
        parts.push({ kind: 'raw', text: lines.slice(j, k).join('\n') });
      }
      j = k;
    }
    parts.push({ kind: 'raw', text: '---' });
    i = end + 1;
  }

  while (i < lines.length) {
    const line = lines[i];

    if (line.trim() === '') {
      parts.push({ kind: 'raw', text: line });
      i += 1;
      continue;
    }

    // Code fence: verbatim up to the closing fence.
    const fence = /^\s*(`{3,}|~{3,})/u.exec(line);
    if (fence) {
      let j = i + 1;
      while (j < lines.length && !lines[j].trimStart().startsWith(fence[1])) j += 1;
      parts.push({ kind: 'raw', text: lines.slice(i, j + 1).join('\n') });
      i = j + 1;
      continue;
    }

    // Generated API tables: verbatim, so `gen:api` output shows in every language.
    if (line.includes('api-tables:start')) {
      let j = i;
      while (j < lines.length && !lines[j].includes('api-tables:end')) j += 1;
      parts.push({ kind: 'raw', text: lines.slice(i, j + 1).join('\n') });
      i = j + 1;
      continue;
    }

    // A block of lines up to the next blank line, extended while a template
    // literal (odd number of backticks) is still open.
    let j = i;
    let ticks = 0;
    while (j < lines.length && (lines[j].trim() !== '' || ticks % 2 === 1)) {
      if (j > i && /^\s*(`{3,}|~{3,})/u.test(lines[j]) && ticks % 2 === 0) break;
      ticks += countBackticks(lines[j]);
      j += 1;
    }
    const block = lines.slice(i, j).join('\n');
    const first = line.trimStart();
    // A line that starts with an inline tag (<kbd>, <code>, …) is prose, not JSX.
    const inlineTag = /^<(kbd|code|em|strong|b|i|a|span|abbr|sup|sub)[\s>]/u.test(first);
    const isRaw = /^(import|export)\s/u.test(first) || (first.startsWith('<') && !inlineTag) || first.startsWith('{') || ticks % 2 === 1 || /^[|:-]*$/u.test(first);
    // Prettier sometimes breaks a sentence before an inline tag and adds a blank
    // line (`… and\n\n<kbd>End</kbd> edit …`). Join the halves into one segment,
    // which also mends the paragraph on the translated page.
    const previous = parts.at(-1)?.text === '' ? parts.at(-2) : undefined;
    if (inlineTag && previous?.kind === 'prose' && !/[.:!?)]$/u.test(previous.text.trimEnd()) && !/^\s*([-*+|#>]|\d+\.)/u.test(previous.text.split('\n').at(-1))) {
      parts.pop();
      previous.text = `${previous.text}\n${block}`;
    } else {
      parts.push({ kind: isRaw ? 'raw' : 'prose', text: block });
    }
    i = j;
  }

  return parts;
}

const pattern = {
  code: /`[^`\n]+`/gu,
  url: /\]\(([^)\s]+)/gu,
  anchor: /\{#[^}]+\}/gu,
  jsx: /<\/?[A-Za-z][^>]*>/gu,
};

const multiset = (text, re) => (text.match(re) ?? []).sort().join('\u0000');

/** A translation is used only if it keeps every code span, link target, anchor, tag and table shape. */
export function validate(source, translation) {
  if (typeof translation !== 'string' || translation.trim() === '') return 'empty';
  for (const [name, re] of Object.entries(pattern)) {
    if (multiset(source, re) !== multiset(translation, re)) return `${name} differs`;
  }
  const shape = text =>
    text
      .split('\n')
      .map(l =>
        l.trimStart().startsWith('|') ? (l.match(/\|/gu) ?? []).length : /^\s*([-*+]|\d+\.)\s/u.test(l) ? 'li' : /^#+\s/u.test(l) ? 'h' : /^:::/u.test(l.trim()) ? ':::' : '',
      )
      .filter(Boolean)
      .join(',');
  if (shape(source) !== shape(translation)) return 'structure differs';
  return null;
}

/** Adds the English `{#id}` to headings that have none, so anchors match the English page. */
function pinHeadingIds(parts) {
  const slugger = createSlugger();
  for (const part of parts) {
    if (part.kind !== 'prose' && part.kind !== 'raw') continue;
    if (part.kind === 'raw') continue;
    part.text = part.text
      .split('\n')
      .map(l => {
        const m = /^(#{1,6})\s+(.*?)\s*$/u.exec(l);
        if (!m) return l;
        const explicit = /\{#([^}]+)\}\s*$/u.exec(m[2]);
        if (explicit) {
          slugger.slug(explicit[1]);
          return l;
        }
        const plain = m[2]
          .replace(/`([^`]*)`/gu, '$1')
          .replace(/\[([^\]]*)\]\([^)]*\)/gu, '$1')
          .replace(/<[^>]+>/gu, '')
          .replace(/[*_]/gu, '');
        return `${m[1]} ${m[2]} {#${slugger.slug(plain)}}`;
      })
      .join('\n');
  }
}

function translationFile(locale, plugin, rel) {
  return join(TRANSLATIONS_DIR, locale, plugin.plugin, `${rel}.json`);
}

function readTranslations(file) {
  if (!existsSync(file)) return {};
  return JSON.parse(readFileSync(file, 'utf8')).segments ?? {};
}

function* pages() {
  for (const plugin of PLUGINS) {
    const root = join(SITE_DIR, plugin.source);
    for (const path of walk(root)) yield { plugin, rel: relative(root, path), path };
  }
}

function render(parts, segments, outPath, sourcePath, stats) {
  return parts
    .map(part => {
      if (part.kind === 'raw') {
        // Relative imports of the page itself (not ones inside example code)
        // must point at the English page's neighbours.
        if (!/^import\s/u.test(part.text)) return part.text;
        return part.text.replace(/^(import\s.*from\s+['"])(\.{1,2}\/[^'"]+)(['"])/gmu, (_, a, p, b) => {
          const target = resolve(dirname(sourcePath), p);
          let rel = relative(dirname(outPath), target);
          if (!rel.startsWith('.')) rel = `./${rel}`;
          return `${a}${rel}${b}`;
        });
      }
      const entry = segments[hash(part.text)];
      const problem = entry ? validate(part.text, entry.translation) : 'missing';
      if (problem) {
        stats[problem === 'missing' || problem === 'empty' ? 'missing' : 'invalid'] += 1;
        if (problem !== 'missing' && problem !== 'empty') stats.problems.push(`${problem}: ${part.text.slice(0, 60)}`);
        return part.kind === 'frontmatter' ? `${part.key}: ${JSON.stringify(part.text)}` : part.text;
      }
      stats.translated += 1;
      return part.kind === 'frontmatter' ? `${part.key}: ${JSON.stringify(entry.translation)}` : entry.translation;
    })
    .join('\n');
}

function segmentsOf(path) {
  const parts = parsePage(readFileSync(path, 'utf8'));
  pinHeadingIds(parts);
  return parts;
}

function gen(locales) {
  for (const locale of locales) {
    for (const plugin of PLUGINS) rmSync(join(SITE_DIR, 'i18n', locale, plugin.plugin, 'current'), { recursive: true, force: true });
    const stats = { translated: 0, missing: 0, invalid: 0, problems: [], pages: 0 };
    for (const { plugin, rel, path } of pages()) {
      const file = translationFile(locale, plugin, rel);
      if (!existsSync(file)) continue; // No translation: Docusaurus falls back to the English page.
      const outPath = join(SITE_DIR, 'i18n', locale, plugin.plugin, 'current', rel);
      mkdirSync(dirname(outPath), { recursive: true });
      writeFileSync(outPath, render(segmentsOf(path), readTranslations(file), outPath, path, stats));
      stats.pages += 1;
    }
    console.log(`i18n-pages ${locale}: ${stats.pages} page(s), ${stats.translated} segment(s) translated, ${stats.missing} missing, ${stats.invalid} invalid`);
    for (const problem of stats.problems.slice(0, 20)) console.log(`  ${problem}`);
  }
  return true;
}

function extract(locale) {
  let added = 0;
  for (const { plugin, rel, path } of pages()) {
    const file = translationFile(locale, plugin, rel);
    const old = readTranslations(file);
    const segments = {};
    for (const part of segmentsOf(path)) {
      if (part.kind === 'raw') continue;
      const key = hash(part.text);
      if (segments[key]) continue;
      segments[key] = old[key] ?? { source: part.text, translation: null };
      if (!old[key]) added += 1;
    }
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `${JSON.stringify({ source: `${plugin.source}/${rel}`, segments }, null, 2)}\n`);
  }
  console.log(`i18n-pages extract ${locale}: ${added} new segment(s) to translate`);
}

function status(strict) {
  let bad = 0;
  for (const locale of LOCALES) {
    const totals = { translated: 0, missing: 0, invalid: 0, pages: 0 };
    for (const { plugin, rel, path } of pages()) {
      const segments = readTranslations(translationFile(locale, plugin, rel));
      let pageMissing = false;
      for (const part of segmentsOf(path)) {
        if (part.kind === 'raw') continue;
        const entry = segments[hash(part.text)];
        const problem = entry ? validate(part.text, entry.translation) : 'missing';
        if (!problem) totals.translated += 1;
        else if (problem === 'missing' || problem === 'empty') {
          totals.missing += 1;
          pageMissing = true;
        } else {
          totals.invalid += 1;
          bad += 1;
          console.log(`  ${locale} ${plugin.source}/${rel}: ${problem}`);
        }
      }
      if (!pageMissing) totals.pages += 1;
    }
    console.log(`${locale}: ${totals.pages} page(s) fully translated, ${totals.translated} segment(s) translated, ${totals.missing} missing, ${totals.invalid} invalid`);
  }
  if (strict && bad) process.exitCode = 1;
}

function check(locale, files) {
  let bad = 0;
  for (const file of files) {
    const data = JSON.parse(readFileSync(file, 'utf8'));
    for (const [key, entry] of Object.entries(data.segments)) {
      const problem = validate(entry.source, entry.translation);
      if (problem && problem !== 'empty') {
        bad += 1;
        console.log(`${file} ${key}: ${problem}`);
      } else if (problem === 'empty') {
        console.log(`${file} ${key}: not translated`);
      }
    }
  }
  console.log(`check ${locale}: ${bad} invalid segment(s)`);
  if (bad) process.exitCode = 1;
}

const [command, arg, ...rest] = process.argv.slice(2);
if (command === 'gen') gen(LOCALES);
else if (command === 'extract' && LOCALES.includes(arg)) extract(arg);
else if (command === 'status') status(arg === '--strict');
else if (command === 'check' && LOCALES.includes(arg)) check(arg, rest);
else {
  console.error('usage: i18n-pages.mjs gen | extract <tr|de|fr|ar> | status [--strict] | check <locale> <file>...');
  process.exitCode = 1;
}
