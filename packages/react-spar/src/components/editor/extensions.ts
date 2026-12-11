import { Image } from '@tiptap/extension-image';
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table';
import { TextAlign } from '@tiptap/extension-text-align';
import { Placeholder } from '@tiptap/extensions';
import { StarterKit } from '@tiptap/starter-kit';

/**
 * The editor's schema. It is also the HTML allow-list: content from `value` and
 * from the source view is parsed through it, so anything it does not list
 * (scripts, event handlers, unknown tags) never reaches the document or `onValueChange`.
 */
export const createExtensions = (placeholder: string) => [
  StarterKit.configure({
    heading: { levels: [1, 2, 3] },
    link: { openOnClick: false, autolink: false },
  }),
  // `end` follows the writing direction, so alignment works in RTL; start is the unaligned default.
  TextAlign.configure({ types: ['heading', 'paragraph'], alignments: ['center', 'end'], defaultAlignment: '' }),
  Image,
  Table,
  TableRow,
  TableHeader,
  TableCell,
  Placeholder.configure({ placeholder }),
];
