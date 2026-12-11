import type { Ref } from 'react';

import type { ClassNamesMap, SlotPropsMap, TakeoffHTMLProps } from '../../core';

export type EditorSlot = 'root' | 'toolbar' | 'toolbarGroup' | 'toolbarButton' | 'urlBar' | 'urlInput' | 'content' | 'source';

/** Every user-facing string of the Editor (visible text and accessible names). */
export interface EditorLabels {
  /** Accessible name of the toolbar. */
  toolbar?: string;
  /** Accessible name of the editing area. */
  content?: string;
  bold?: string;
  italic?: string;
  underline?: string;
  strike?: string;
  heading1?: string;
  heading2?: string;
  heading3?: string;
  bulletList?: string;
  orderedList?: string;
  alignStart?: string;
  alignCenter?: string;
  alignEnd?: string;
  link?: string;
  image?: string;
  table?: string;
  codeBlock?: string;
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
   * Prevents editing. The toolbar is hidden.
   * @defaultValue false
   */
  readOnly?: boolean;
  /** Hides the HTML source button. */
  hideSource?: boolean;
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
