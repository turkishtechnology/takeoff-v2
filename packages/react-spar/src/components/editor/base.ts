import { createComponentBase } from '../../core';

import type { EditorProps, EditorSlot } from './types';

// @archetype react-enhancement — no upstream Spar primitive for Editor; the takeoff layer owns the DOM.
export const EditorBase = createComponentBase<EditorProps, EditorSlot>({
  name: 'Editor',
  slots: ['root', 'toolbar', 'typography', 'select', 'operation', 'group', 'segment', 'panel', 'panelItem', 'urlBar', 'urlInput', 'body', 'content', 'counter', 'source'] as const,
  classes: {
    root: 'tk-editor',
    toolbar: 'tk-editor-toolbar',
    typography: 'tk-editor-typography',
    select: 'tk-editor-select',
    operation: 'tk-editor-operation',
    group: 'tk-editor-group',
    segment: 'tk-editor-segment',
    panel: 'tk-editor-panel',
    panelItem: 'tk-editor-panel-item',
    urlBar: 'tk-editor-url-bar',
    urlInput: 'tk-editor-url-input',
    body: 'tk-editor-body',
    content: 'tk-editor-content',
    counter: 'tk-editor-counter',
    source: 'tk-editor-source',
  },
});
