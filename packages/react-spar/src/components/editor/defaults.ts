// Defaults and user-facing strings for Editor. Every visible or accessible
// string belongs here so consumers can override it (see "User-facing strings"
// in docs/component-authoring-contract.md).
import type { EditorLabels } from './types';

export const DEFAULT_LABELS: Required<EditorLabels> = {
  toolbar: 'Formatting',
  content: 'Rich text editor',
  bold: 'Bold',
  italic: 'Italic',
  underline: 'Underline',
  strike: 'Strikethrough',
  heading1: 'Heading 1',
  heading2: 'Heading 2',
  heading3: 'Heading 3',
  bulletList: 'Bulleted list',
  orderedList: 'Numbered list',
  alignStart: 'Align start',
  alignCenter: 'Align center',
  alignEnd: 'Align end',
  link: 'Link',
  image: 'Image',
  table: 'Insert table',
  codeBlock: 'Code block',
  undo: 'Undo',
  redo: 'Redo',
  source: 'HTML source',
  sourceInput: 'HTML source code',
  urlInput: 'URL',
  apply: 'Apply',
  remove: 'Remove',
  cancel: 'Cancel',
};

export const DEFAULT_PLACEHOLDER = '';
