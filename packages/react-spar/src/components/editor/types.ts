import type { Ref } from 'react';

import type { ClassNamesMap, SlotPropsMap, TakeoffHTMLProps } from '../../core';

export type EditorSlot =
  'root' | 'toolbar' | 'typography' | 'select' | 'operation' | 'group' | 'segment' | 'panel' | 'panelItem' | 'urlBar' | 'urlInput' | 'body' | 'content' | 'counter' | 'source';

/** Colour of the toolbar surface. */
export type EditorHeaderType = 'basic' | 'light' | 'dark' | 'primary';

/** Every user-facing string of the Editor (visible text and accessible names). */
export interface EditorLabels {
  /** Accessible name of the toolbar. */
  toolbar?: string;
  /** Accessible name of the editing area (used when no Field label is present). */
  content?: string;
  fontFamily?: string;
  fontSize?: string;
  textColor?: string;
  resetColor?: string;
  bold?: string;
  italic?: string;
  underline?: string;
  strike?: string;
  bulletList?: string;
  orderedList?: string;
  alignStart?: string;
  alignCenter?: string;
  alignEnd?: string;
  alignJustify?: string;
  emoji?: string;
  image?: string;
  link?: string;
  heading1?: string;
  heading2?: string;
  heading3?: string;
  codeBlock?: string;
  table?: string;
  undo?: string;
  redo?: string;
  /** Toolbar button that switches between the visual editor and the HTML source. */
  source?: string;
  /** Accessible name of the HTML source textarea. */
  sourceInput?: string;
  /** Accessible name of the link / image URL field. */
  urlInput?: string;
  apply?: string;
  remove?: string;
  cancel?: string;
  /** Accessible name of the colour and emoji pickers. */
  colors?: string;
  emojis?: string;
  highlight?: string;
  resetHighlight?: string;
  indent?: string;
  outdent?: string;
  subscript?: string;
  superscript?: string;
  embed?: string;
  /** Accessible name of the embed address field. */
  embedUrl?: string;
  /** Shown when the embed address is not on the allowed list. */
  embedRefused?: string;
  fullscreen?: string;
  tableCellColor?: string;
  /** Accessible name of the image description field. */
  imageAlt?: string;
  /** Accessible name of the table tools group, and its buttons. */
  tableTools?: string;
  tableAddRowBefore?: string;
  tableAddRowAfter?: string;
  tableDeleteRow?: string;
  tableAddColumnBefore?: string;
  tableAddColumnAfter?: string;
  tableDeleteColumn?: string;
  tableDelete?: string;
  /**
   * Readable names for the colour swatches, keyed by the colour value (e.g. `{ '#C8001E': 'Red' }`).
   * A swatch without an entry is announced by its value.
   */
  colorNames?: Record<string, string>;
}

export interface EditorProps extends Omit<TakeoffHTMLProps<'div'>, 'defaultValue' | 'onChange' | 'children'> {
  /** Ref forwarded to the root div element. */
  ref?: Ref<HTMLDivElement>;
  /** Controlled HTML content. */
  value?: string;
  /** Initial HTML content for the uncontrolled editor. */
  defaultValue?: string;
  /**
   * Called with the HTML after every edit. An empty document is reported as
   * `''`. HTML is always normalised through the editor's schema, so tags and
   * attributes the editor does not support are dropped.
   */
  onValueChange?: (html: string) => void;
  /** Placeholder shown while the document is empty. */
  placeholder?: string;
  /**
   * Prevents editing. The toolbar is hidden. Falls back to the surrounding
   * `Field`'s `readOnly`.
   * @defaultValue false
   */
  readOnly?: boolean;
  /** Disables the editor and its toolbar. Falls back to the surrounding `Field`'s `disabled`. */
  disabled?: boolean;
  /** Marks the editor invalid (error border). Falls back to the surrounding `Field`'s `invalid`. */
  invalid?: boolean;
  /**
   * Name of the form field. Renders a hidden input that carries the current HTML, so the editor takes
   * part in native form submission.
   */
  name?: string;
  /**
   * Decides which image sources are allowed, for the image panel, pasted HTML, `value` and the source
   * view. Disallowed images are dropped. By default every source the editor supports is allowed.
   */
  isImageSourceAllowed?: (src: string) => boolean;
  /**
   * Turns on the embed button (video / iframe) and lists the hosts it may point at, e.g.
   * `['youtube.com', 'player.vimeo.com']` (subdomains match). Only `https` addresses on the list
   * are embedded, in a sandboxed iframe; iframes from other hosts are dropped from incoming HTML.
   * YouTube and Vimeo page links are turned into player links. Off by default.
   */
  embedHosts?: string[];
  /** Shows the full screen button. Off by default. */
  showFullscreen?: boolean;
  /** Maximum number of characters. Typing and pasting stop at the limit. */
  maxLength?: number;
  /**
   * Shows the character counter under the text. Defaults to on when `maxLength` is set.
   */
  showCounter?: boolean;
  /**
   * Colour of the toolbar surface.
   * @defaultValue 'basic'
   */
  headerType?: EditorHeaderType;
  /** Hides the HTML source button. */
  hideSource?: boolean;
  /**
   * Font families offered in the toolbar. The first entry is the default and
   * leaves the text unstyled.
   */
  fontFamilies?: string[];
  /**
   * Font sizes in px offered in the toolbar. `defaultFontSize` leaves the text unstyled.
   */
  fontSizes?: number[];
  /** Size in px that is the editor's body size (unstyled). @defaultValue 14 */
  defaultFontSize?: number;
  /** Text colours (any CSS colour) offered by the colour button. */
  colors?: string[];
  /**
   * Fills offered for background colour and table cells. Separate from `colors` because text colours
   * are dark and would hide dark text.
   */
  backgroundColors?: string[];
  /** Emoji offered by the emoji button. */
  emojis?: string[];
  /** Overrides for the built-in English strings. */
  labels?: EditorLabels;
  /** Per-slot extra classes. */
  classNames?: ClassNamesMap<EditorSlot>;
  /** Per-slot HTML-attribute overrides. */
  slotProps?: SlotPropsMap<EditorSlot>;
}

declare module '../../core/theme' {
  interface ComponentThemeRegistry {
    Editor: import('../../core').ComponentThemeConfig<EditorProps, EditorSlot>;
  }
}
