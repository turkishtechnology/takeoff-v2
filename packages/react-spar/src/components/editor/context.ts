import { createContext, useContext, type MutableRefObject } from 'react';

import type { SlotAttrsFn } from '../../core';

import type { EditorInstance, EditorLabels, EditorSlot } from './types';

/** What the root shares with `Editor.Toolbar`, `Editor.Content` and `Editor.Counter`. */
export interface EditorContextValue {
  /** `null` until the editor mounts on the client. */
  editor: EditorInstance | null;
  slot: SlotAttrsFn<EditorSlot>;
  text: Required<EditorLabels>;
  colorNames: Record<string, string>;
  disabled: boolean;
  readOnly: boolean;
  embedHosts: string[];
  allowImage: MutableRefObject<((src: string) => boolean) | undefined>;
  maxLength: number | undefined;
  isSource: boolean;
  toggleSource: () => void;
  /** Text of the HTML source view, and its change handler. */
  source: string;
  setSource: (html: string) => void;
  isFullscreen: boolean;
  toggleFullscreen: () => void;
}

export const EditorContext = createContext<EditorContextValue | null>(null);

export const useEditorContext = (part: string) => {
  const context = useContext(EditorContext);
  if (!context) throw new Error(`<${part}> must be rendered inside <Editor>.`);
  return context;
};
