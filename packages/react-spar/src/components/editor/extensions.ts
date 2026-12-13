import { Plugin } from '@tiptap/pm/state';
import type { Node as PMNode } from '@tiptap/pm/model';
import { Extension } from '@tiptap/react';
import { Image } from '@tiptap/extension-image';
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table';
import { TextAlign } from '@tiptap/extension-text-align';
import { Color, FontFamily, FontSize, TextStyle } from '@tiptap/extension-text-style';
import { CharacterCount, Placeholder } from '@tiptap/extensions';
import { StarterKit } from '@tiptap/starter-kit';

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

export const createExtensions = (placeholder: string, limit: LengthLimit) => [
  // StarterKit v3 already includes Link and Underline.
  StarterKit.configure({
    heading: { levels: [1, 2, 3] },
    link: { openOnClick: false, autolink: false, HTMLAttributes: { target: null, rel: 'noopener noreferrer' } },
  }),
  TextStyle,
  FontFamily,
  FontSize,
  Color,
  // The toolbar sets center/end/justify (`end` follows the writing direction, so it works in RTL; start is
  // the unaligned default). left/right/start are kept when they arrive in incoming HTML (e.g. migrated v1 content).
  TextAlign.configure({ types: ['heading', 'paragraph'], alignments: ['left', 'right', 'start', 'center', 'end', 'justify'], defaultAlignment: '' }),
  Image,
  Table,
  TableRow,
  TableHeader,
  TableCell,
  Placeholder.configure({ placeholder }),
  CharacterCount,
  createMaxLength(limit),
];
