import { createComponentBase } from '../../core';

import type { EditorProps, EditorSlot } from './types';

// @archetype react-enhancement — no upstream Spar primitive for Editor; the takeoff layer owns the DOM.
export const EditorBase = createComponentBase<EditorProps, EditorSlot>({
  name: 'Editor',
  slots: ['root', 'toolbar', 'toolbarGroup', 'toolbarButton', 'urlBar', 'urlInput', 'content', 'source'] as const,
  classes: {
    root: 'tk-editor',
    toolbar: 'tk-editor-toolbar',
    toolbarGroup: 'tk-editor-toolbar-group',
    toolbarButton: 'tk-editor-toolbar-button',
    urlBar: 'tk-editor-url-bar',
    urlInput: 'tk-editor-url-input',
    content: 'tk-editor-content',
    source: 'tk-editor-source',
  },
});
