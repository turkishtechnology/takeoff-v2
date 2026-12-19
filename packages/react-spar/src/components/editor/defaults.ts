// Defaults and user-facing strings for Editor. Every visible or accessible
// string belongs here so consumers can override it (see "User-facing strings"
// in docs/component-authoring-contract.md).
import type { EditorHeaderType, EditorLabels, EditorTools } from './types';

export const DEFAULT_LABELS: Required<EditorLabels> = {
  toolbar: 'Formatting',
  content: 'Rich text editor',
  fontFamily: 'Font family',
  fontSize: 'Font size',
  textColor: 'Text color',
  resetColor: 'Default color',
  bold: 'Bold',
  italic: 'Italic',
  underline: 'Underline',
  strike: 'Strikethrough',
  bulletList: 'Bulleted list',
  orderedList: 'Numbered list',
  alignStart: 'Align start',
  alignCenter: 'Align center',
  alignEnd: 'Align end',
  alignJustify: 'Justify',
  emoji: 'Emoji',
  image: 'Image',
  link: 'Link',
  heading1: 'Heading 1',
  heading2: 'Heading 2',
  heading3: 'Heading 3',
  codeBlock: 'Code block',
  table: 'Insert table',
  undo: 'Undo',
  redo: 'Redo',
  source: 'HTML source',
  sourceInput: 'HTML source code',
  urlInput: 'URL',
  apply: 'Apply',
  remove: 'Remove',
  cancel: 'Cancel',
  colors: 'Text colors',
  emojis: 'Emoji',
  highlight: 'Background color',
  resetHighlight: 'No background',
  indent: 'Increase indent',
  outdent: 'Decrease indent',
  subscript: 'Subscript',
  superscript: 'Superscript',
  embed: 'Embed video',
  embedUrl: 'Video or page address',
  embedRefused: 'This address is not allowed.',
  fullscreen: 'Full screen',
  tableCellColor: 'Cell color',
  imageAlt: 'Image description',
  tableTools: 'Table',
  tableAddRowBefore: 'Add row above',
  tableAddRowAfter: 'Add row below',
  tableDeleteRow: 'Delete row',
  tableAddColumnBefore: 'Add column before',
  tableAddColumnAfter: 'Add column after',
  tableDeleteColumn: 'Delete column',
  tableDelete: 'Delete table',
  colorNames: {
    '#222530': 'Black',
    '#717784': 'Gray',
    '#C8001E': 'Takeoff red',
    '#E5484D': 'Red',
    '#F76B15': 'Orange',
    '#F5D90A': 'Yellow',
    '#30A46C': 'Green',
    '#0091FF': 'Sky blue',
    '#3B82F6': 'Blue',
    '#8E4EC6': 'Purple',
    '#FEF3C7': 'Light yellow',
    '#D1FAE5': 'Light green',
    '#DBEAFE': 'Light blue',
    '#FCE7F3': 'Light pink',
    '#FFEDD5': 'Light orange',
    '#EDE9FE': 'Light purple',
    '#ECF0F1': 'Light gray',
  },
};

export const DEFAULT_PLACEHOLDER = '';
export const DEFAULT_HEADER_TYPE: EditorHeaderType = 'basic';
export const DEFAULT_FONT_FAMILIES = ['Geologica', 'Arial', 'Georgia', 'Times New Roman', 'Courier New'];
export const DEFAULT_FONT_SIZES = [10, 12, 14, 16, 18, 20, 24, 32];
export const DEFAULT_FONT_SIZE = 14;
/** Light, soft fills: they keep dark text readable, unlike the text palette. */
export const DEFAULT_BACKGROUND_COLORS = ['#FEF3C7', '#F5D90A', '#D1FAE5', '#DBEAFE', '#FCE7F3', '#FFEDD5', '#EDE9FE', '#ECF0F1'];
export const DEFAULT_COLORS = ['#222530', '#717784', '#C8001E', '#E5484D', '#F76B15', '#F5D90A', '#30A46C', '#0091FF', '#3B82F6', '#8E4EC6'];
export const DEFAULT_EMOJIS = ['😀', '😂', '😊', '😍', '😎', '🤔', '👍', '👏', '🙏', '🎉', '🔥', '✨', '❤️', '✅', '⚠️', '❌', '✈️', '🌍', '📌', '💡'];

/**
 * The toolbar `Editor.Toolbar` shows when `tools` is not set. `embed` only appears when the editor
 * has `embedHosts`. `fullscreen` is not part of it: add it with `[...defaultEditorTools, ['fullscreen']]`.
 */
export const DEFAULT_TOOLS: EditorTools = [
  ['fontFamily', 'fontSize'],
  ['textColor', 'highlight'],
  ['bold', 'italic', 'underline', 'strike', 'subscript', 'superscript'],
  ['outdent', 'indent'],
  ['bulletList', 'orderedList'],
  ['alignStart', 'alignCenter', 'alignEnd', 'alignJustify'],
  ['emoji', 'image', 'link', 'embed'],
  ['heading1', 'heading2', 'heading3', 'codeBlock', 'table'],
  ['undo', 'redo'],
  ['source'],
];
