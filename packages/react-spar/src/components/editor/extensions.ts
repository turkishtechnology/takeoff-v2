import { Plugin } from '@tiptap/pm/state';
import type { Node as PMNode } from '@tiptap/pm/model';
import { Extension, type AnyExtension } from '@tiptap/react';
import { Image } from '@tiptap/extension-image';
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table';
import { TextAlign } from '@tiptap/extension-text-align';
import { BackgroundColor, Color, FontFamily, FontSize, TextStyle } from '@tiptap/extension-text-style';
import { CharacterCount, Placeholder } from '@tiptap/extensions';
import { Subscript } from '@tiptap/extension-subscript';
import { Superscript } from '@tiptap/extension-superscript';
import { StarterKit } from '@tiptap/starter-kit';

import { createEmbed } from './embed';

/**
 * The editor's schema. It is also the HTML allow-list: content from `value` and
 * from the source view is parsed through it, so anything it does not list
 * (scripts, event handlers, unknown tags) never reaches the document or `onValueChange`.
 */
export interface LengthLimit {
  /** Current `maxLength`. Mutable: it can change after mount. */
  max: number | undefined;
  /** True while HTML from outside the typing path (`value`, source view) is applied: it is never refused. */
  lifted: boolean;
}

/**
 * Enforces `maxLength` on typing and pasting (paste is trimmed to fit). It is separate from
 * CharacterCount's own `limit` so the limit can change after mount and be lifted for external content.
 */
const createMaxLength = (limit: LengthLimit) =>
  Extension.create({
    name: 'maxLength',
    addProseMirrorPlugins() {
      const count = (node: PMNode) => this.editor.storage.characterCount.characters({ node }) as number;
      return [
        new Plugin({
          filterTransaction: (transaction, state) => {
            const max = limit.max;
            if (limit.lifted || !max || !transaction.docChanged) return true;
            const oldSize = count(state.doc);
            const newSize = count(transaction.doc);
            if (newSize <= max || newSize <= oldSize) return true;
            if (oldSize > max || !transaction.getMeta('paste')) return false;
            // Pasted content: cut what does not fit.
            const end = transaction.selection.$head.pos;
            transaction.deleteRange(end - (newSize - max), end);
            return count(transaction.doc) <= max;
          },
        }),
      ];
    },
  });

/** Paragraph indent step in px (TinyMCE's default), and the most levels offered (800px). */
export const INDENT_STEP = 40;
export const MAX_INDENT = 20;

/** `40px`, `2.5em`, `30pt`, `0.5in` to px (1em = 16px, the browser default). */
const toPx = (value: string): number => {
  const n = parseFloat(value);
  if (!Number.isFinite(n) || n <= 0) return 0;
  if (/em$/i.test(value)) return n * 16;
  if (/pt$/i.test(value)) return (n * 96) / 72;
  if (/in$/i.test(value)) return n * 96;
  if (/cm$/i.test(value)) return (n * 96) / 2.54;
  return n;
};

/**
 * Block indent as a level, on paragraphs, headings, list items and blockquotes. Incoming
 * `padding-left`, `margin-left` (Word and Outlook write that) and their logical forms, in px, em, pt
 * or in, become a level of 40px; it is written back as `padding-inline-start`, which follows the
 * writing direction. Higher levels than MAX_INDENT are cut to it.
 */
const Indent = Extension.create({
  name: 'indent',
  addGlobalAttributes() {
    return [
      {
        types: ['paragraph', 'heading', 'listItem', 'blockquote'],
        attributes: {
          indent: {
            default: 0,
            parseHTML: (element: HTMLElement) => {
              const s = element.style;
              const px = toPx(s.paddingInlineStart || s.paddingLeft || s.marginInlineStart || s.marginLeft || s.paddingRight || s.marginRight);
              return px > 0 ? Math.min(MAX_INDENT, Math.max(1, Math.round(px / INDENT_STEP))) : 0;
            },
            renderHTML: (attributes: Record<string, unknown>) =>
              Number(attributes.indent) > 0 ? { style: `padding-inline-start: ${Number(attributes.indent) * INDENT_STEP}px` } : {},
          },
        },
      },
    ];
  },
});

/** Cell background colour and width (`style`), kept from incoming tables and set from the table tools. */
const CellStyle = Extension.create({
  name: 'cellStyle',
  addGlobalAttributes() {
    return [
      {
        types: ['tableCell', 'tableHeader', 'table'],
        attributes: {
          backgroundColor: {
            default: null,
            parseHTML: (element: HTMLElement) => element.style.backgroundColor || null,
            renderHTML: (attributes: Record<string, unknown>) => (attributes.backgroundColor ? { style: `background-color: ${String(attributes.backgroundColor)}` } : {}),
          },
          width: {
            default: null,
            parseHTML: (element: HTMLElement) => element.style.width || null,
            renderHTML: (attributes: Record<string, unknown>) => (attributes.width ? { style: `width: ${String(attributes.width)}` } : {}),
          },
        },
      },
    ];
  },
});

export const createExtensions = (placeholder: string, limit: LengthLimit, embedHosts: readonly string[], extra: readonly AnyExtension[]) => [
  // StarterKit v3 already includes Link and Underline.
  StarterKit.configure({
    heading: { levels: [1, 2, 3] },
    link: { openOnClick: false, autolink: false, HTMLAttributes: { target: null, rel: 'noopener noreferrer' } },
  }),
  TextStyle,
  FontFamily,
  FontSize,
  Color,
  BackgroundColor,
  Subscript,
  Superscript,
  Indent,
  CellStyle,
  // The toolbar sets center/end/justify (`end` follows the writing direction, so it works in RTL; start is
  // the unaligned default). left/right/start are kept when they arrive in incoming HTML (e.g. migrated v1 content).
  TextAlign.configure({ types: ['heading', 'paragraph'], alignments: ['left', 'right', 'start', 'center', 'end', 'justify'], defaultAlignment: '' }),
  Image,
  Table,
  TableRow,
  TableHeader,
  TableCell,
  ...(embedHosts.length ? [createEmbed(embedHosts)] : []),
  Placeholder.configure({ placeholder }),
  CharacterCount,
  createMaxLength(limit),
  ...extra,
];
