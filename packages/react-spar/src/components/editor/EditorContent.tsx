import { EditorContent as TiptapContent } from '@tiptap/react';

import { useEditorContext } from './context';
import type { EditorContentProps } from './types';

/**
 * Editor.Content — the editing area. While the HTML source view is on it shows the source
 * textarea instead. Children (usually `Editor.Counter`) render under the text, inside the same padded box.
 */
export const EditorContent = (props: EditorContentProps) => {
  const { children, className, ...nativeProps } = props;
  const { editor, slot, text, disabled, readOnly, isSource, source, setSource } = useEditorContext('Editor.Content');
  const body = slot('body');

  return (
    <div {...nativeProps} {...body} className={className ? `${body.className ?? ''} ${className}`.trim() : body.className}>
      {isSource ? (
        <textarea
          value={source}
          onChange={event => setSource(event.target.value)}
          aria-label={text.sourceInput}
          spellCheck={false}
          dir="ltr"
          disabled={disabled}
          readOnly={readOnly}
          {...slot('source')}
        />
      ) : (
        <TiptapContent editor={editor} {...slot('content')} />
      )}
      {children}
    </div>
  );
};

EditorContent.displayName = 'Editor.Content';
