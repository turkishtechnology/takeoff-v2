import { useEditorState } from '@tiptap/react';

import { useEditorContext } from './context';
import type { EditorCounterProps } from './types';

/** Editor.Counter — the character count, shown as `count/maxLength` when the editor has a `maxLength`. */
export const EditorCounter = (props: EditorCounterProps) => {
  const { className, ...nativeProps } = props;
  const { editor, slot, maxLength } = useEditorContext('Editor.Counter');
  const count = useEditorState({ editor, selector: ({ editor: e }) => (e?.storage.characterCount?.characters?.() as number | undefined) ?? 0 });
  const counter = slot('counter');

  return (
    <div aria-live="off" {...nativeProps} {...counter} className={className ? `${counter.className ?? ''} ${className}`.trim() : counter.className}>
      {count ?? 0}
      {maxLength !== undefined ? `/${maxLength}` : null}
    </div>
  );
};

EditorCounter.displayName = 'Editor.Counter';
