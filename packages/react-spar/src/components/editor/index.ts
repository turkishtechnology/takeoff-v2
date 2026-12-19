import { DEFAULT_TOOLS } from './defaults';
import { Editor as EditorRoot } from './Editor';
import { EditorContent } from './EditorContent';
import { EditorCounter } from './EditorCounter';
import { EditorToolbar } from './EditorToolbar';

const Editor = Object.assign(EditorRoot, {
  Toolbar: EditorToolbar,
  Content: EditorContent,
  Counter: EditorCounter,
});

/** The default `tools` of `Editor.Toolbar`, to extend or reorder: `[...defaultEditorTools, ['fullscreen']]`. */
const defaultEditorTools = DEFAULT_TOOLS;

export { Editor, defaultEditorTools };

export type {
  EditorContentProps,
  EditorCounterProps,
  EditorExtension,
  EditorHeaderType,
  EditorInstance,
  EditorLabels,
  EditorProps,
  EditorSlot,
  EditorToolbarCustomItem,
  EditorToolbarItem,
  EditorToolbarProps,
  EditorToolbarTool,
  EditorTools,
} from './types';
