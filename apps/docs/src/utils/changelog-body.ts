/**
 * Parser for the Markdown that Changesets writes into a package CHANGELOG.md
 * version section. It understands the small subset Changesets emits:
 * `###` headings, `- ` bullets with indented continuation lines, nested
 * `  - ` bullets, fenced code blocks and plain paragraphs. Inline Markdown
 * (code spans, links, bold) is left in the text for the renderer.
 */

export type ChangelogBodyItem = {
  /** The bullet text, continuation lines joined with a space. */
  text: string;
  /** Nested bullets (e.g. the packages listed under "Updated dependencies"). */
  sub: string[];
  /** Fenced code blocks that belong to the bullet. */
  code: string[];
};

export type ChangelogBodyBlock =
  { type: 'heading'; text: string } | { type: 'paragraph'; text: string } | { type: 'code'; code: string } | { type: 'list'; items: ChangelogBodyItem[] };

export type ChangelogItemMeta = {
  pr?: { number: string; url: string };
  commit?: { sha: string; url: string };
  author?: { name: string; url: string };
  /** The text with the Changesets prefix (PR, commit, "Thanks …! -") removed. */
  text: string;
};

const FENCE = /^(\s*)```/u;

export function parseChangelogBody(body: string): ChangelogBodyBlock[] {
  const blocks: ChangelogBodyBlock[] = [];
  let list: ChangelogBodyItem[] | null = null;
  let item: ChangelogBodyItem | null = null;
  let para: string[] = [];
  let fence: { indent: number; lines: string[] } | null = null;

  const flushPara = (): void => {
    if (para.length > 0) {
      blocks.push({ type: 'paragraph', text: para.join(' ') });
      para = [];
    }
  };
  const closeList = (): void => {
    list = null;
    item = null;
  };

  for (const raw of body.split(/\r?\n/u)) {
    if (fence) {
      if (FENCE.test(raw)) {
        const code = fence.lines.join('\n');
        if (item) item.code.push(code);
        else blocks.push({ type: 'code', code });
        fence = null;
      } else {
        fence.lines.push(raw.slice(Math.min(fence.indent, raw.length - raw.trimStart().length)));
      }
      continue;
    }
    const fenceMatch = FENCE.exec(raw);
    if (fenceMatch) {
      flushPara();
      if (fenceMatch[1].length === 0) closeList();
      fence = { indent: fenceMatch[1].length, lines: [] };
      continue;
    }
    const trimmed = raw.trim();
    if (trimmed === '') {
      flushPara();
      continue;
    }
    const indent = raw.length - raw.trimStart().length;
    const heading = /^#{2,6}\s+(.+)$/u.exec(trimmed);
    if (indent === 0 && heading) {
      flushPara();
      closeList();
      blocks.push({ type: 'heading', text: heading[1] });
      continue;
    }
    if (indent === 0 && trimmed.startsWith('- ')) {
      flushPara();
      if (!list) {
        const items: ChangelogBodyItem[] = [];
        list = items;
        blocks.push({ type: 'list', items });
      }
      item = { text: trimmed.slice(2), sub: [], code: [] };
      list.push(item);
      continue;
    }
    if (indent > 0 && item) {
      if (trimmed.startsWith('- ')) {
        item.sub.push(trimmed.slice(2));
      } else if (indent >= 4 && item.sub.length > 0) {
        item.sub[item.sub.length - 1] += ` ${trimmed}`;
      } else {
        item.text += ` ${trimmed}`;
      }
      continue;
    }
    closeList();
    para.push(trimmed);
  }
  flushPara();
  return blocks;
}

const ITEM_PREFIX = /^(?:\[#(\d+)\]\(([^)]+)\)\s*)?(?:\[`?([0-9a-f]{7,40})`?\]\(([^)]+)\)\s*)?(?:Thanks \[@([^\]]+)\]\(([^)]+)\)!\s*)?(?:-\s+)?/u;

/** Splits the PR, commit and author that `@changesets/changelog-github` puts in front of a bullet. */
export function parseItemMeta(text: string): ChangelogItemMeta {
  const m = ITEM_PREFIX.exec(text);
  if (!m || m[0].length === 0) return { text };
  return {
    pr: m[1] ? { number: m[1], url: m[2] } : undefined,
    commit: m[3] ? { sha: m[3].slice(0, 7), url: m[4] } : undefined,
    author: m[5] ? { name: m[5], url: m[6] } : undefined,
    text: text.slice(m[0].length),
  };
}

export type InlineToken = { type: 'text'; text: string } | { type: 'code'; text: string } | { type: 'bold'; text: string } | { type: 'link'; text: string; href: string };

const INLINE = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/gu;

export function tokenizeInline(text: string): InlineToken[] {
  return text
    .split(INLINE)
    .filter(part => part !== '')
    .map((part): InlineToken => {
      if (part.startsWith('`') && part.endsWith('`') && part.length > 2) return { type: 'code', text: part.slice(1, -1) };
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) return { type: 'bold', text: part.slice(2, -2) };
      const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/u.exec(part);
      if (link) return { type: 'link', text: link[1], href: link[2] };
      return { type: 'text', text: part };
    });
}
