import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';

import { composeRootAttrs, useSlots } from '../../core';
import { useComponentTheme } from '../../provider';
import { useProviderDirection } from '../../provider-context';
import { Button } from '../button';

import { EditorBase } from './base';
import { DEFAULT_LABELS, DEFAULT_PLACEHOLDER } from './defaults';
import { createExtensions } from './extensions';
import type { EditorProps, EditorSlot } from './types';

type UrlMode = 'link' | 'image';

/**
 * Editor — a rich text editor with a toolbar and an HTML source view, built on
 * Tiptap (ProseMirror).
 *
 * Spar ships no rich text primitive, so the engine is third-party (the Table /
 * TanStack precedent). Tiptap types stay internal: the public API is HTML in
 * (`value` / `defaultValue`) and HTML out (`onValueChange`).
 *
 * @example
 * ```tsx
 * const [html, setHtml] = useState('<p>Hello</p>');
 * <Editor value={html} onValueChange={setHtml} />
 * ```
 */
export const Editor = (props: EditorProps) => {
  const theme = useComponentTheme('Editor');
  const slotAttrsOf = useSlots(EditorBase, theme, props);
  const providerDir = useProviderDirection();

  const { rootAttrs, rest } = composeRootAttrs<EditorProps, EditorSlot>(EditorBase, props, theme, {
    stateAttrs: ({ readOnly }) => ({ 'data-readonly': readOnly ? '' : undefined }),
  });

  const {
    ref,
    value,
    defaultValue,
    onValueChange,
    placeholder = DEFAULT_PLACEHOLDER,
    readOnly = false,
    hideSource = false,
    labels,
    classNames: _c,
    slotProps: _s,
    dir,
    ...nativeProps
  } = rest as typeof rest & EditorProps;

  const text = { ...DEFAULT_LABELS, ...labels };
  const effectiveDir = dir ?? providerDir;
  const extensions = useMemo(() => createExtensions(placeholder), [placeholder]);

  // Last HTML this editor reported, so a controlled `value` echo is not re-applied.
  const lastEmitted = useRef<string | undefined>(undefined);
  const onValueChangeRef = useRef(onValueChange);
  onValueChangeRef.current = onValueChange;

  const [isSource, setIsSource] = useState(false);
  const [source, setSource] = useState('');
  const [urlMode, setUrlMode] = useState<UrlMode | null>(null);
  const [url, setUrl] = useState('');

  const editor = useEditor({
    extensions,
    content: value ?? defaultValue ?? '',
    editable: !readOnly,
    // Server render shows nothing for the editing area; the editor mounts on the client.
    immediatelyRender: false,
    editorProps: {
      attributes: { 'role': 'textbox', 'aria-multiline': 'true', 'aria-label': text.content, ...(effectiveDir ? { dir: effectiveDir } : { dir: 'auto' }) },
    },
    onUpdate: ({ editor: instance }) => {
      const html = instance.isEmpty ? '' : instance.getHTML();
      lastEmitted.current = html;
      onValueChangeRef.current?.(html);
    },
  });

  useEffect(() => {
    editor?.setEditable(!readOnly);
  }, [editor, readOnly]);

  // Controlled value: apply external changes only.
  useEffect(() => {
    if (!editor || value === undefined || value === lastEmitted.current) return;
    if (value !== (editor.isEmpty ? '' : editor.getHTML())) editor.commands.setContent(value, { emitUpdate: false });
  }, [editor, value]);

  const state = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      e
        ? {
            bold: e.isActive('bold'),
            italic: e.isActive('italic'),
            underline: e.isActive('underline'),
            strike: e.isActive('strike'),
            h1: e.isActive('heading', { level: 1 }),
            h2: e.isActive('heading', { level: 2 }),
            h3: e.isActive('heading', { level: 3 }),
            bullet: e.isActive('bulletList'),
            ordered: e.isActive('orderedList'),
            alignStart: !e.isActive({ textAlign: 'center' }) && !e.isActive({ textAlign: 'end' }),
            alignCenter: e.isActive({ textAlign: 'center' }),
            alignEnd: e.isActive({ textAlign: 'end' }),
            link: e.isActive('link'),
            code: e.isActive('codeBlock'),
            canUndo: e.can().undo(),
            canRedo: e.can().redo(),
          }
        : null,
  });

  const toolbarButton = (key: string, label: string, content: ReactNode, onClick: () => void, pressed?: boolean, disabled?: boolean) => (
    <Button
      key={key}
      type="button"
      size="small"
      appearance="text"
      variant="neutral"
      aria-label={label}
      title={label}
      pressed={pressed}
      disabled={disabled || isSource}
      // Keep the editor selection while the button is pressed.
      onMouseDown={event => event.preventDefault()}
      onClick={onClick}
      {...slotAttrsOf('toolbarButton')}
    >
      {content}
    </Button>
  );

  const group = (key: string, children: ReactNode) => (
    <div key={key} role="group" {...slotAttrsOf('toolbarGroup')}>
      {children}
    </div>
  );

  const openUrl = (mode: UrlMode) => {
    if (!editor) return;
    setUrl(mode === 'link' ? ((editor.getAttributes('link').href as string | undefined) ?? '') : '');
    setUrlMode(mode);
  };

  const submitUrl = (event: FormEvent) => {
    event.preventDefault();
    if (!editor || !urlMode) return;
    const href = url.trim();
    if (urlMode === 'link') {
      if (href) editor.chain().focus().extendMarkRange('link').setLink({ href }).run();
      else editor.chain().focus().extendMarkRange('link').unsetLink().run();
    } else if (href) {
      editor.chain().focus().setImage({ src: href }).run();
    }
    setUrlMode(null);
  };

  const toggleSource = () => {
    if (!editor) return;
    if (!isSource) {
      setSource(editor.isEmpty ? '' : editor.getHTML());
      setIsSource(true);
      return;
    }
    // Back to visual: parse the HTML through the schema (normalises and drops unsupported markup).
    editor.commands.setContent(source, { emitUpdate: true });
    setIsSource(false);
  };

  const toolbar =
    readOnly || !editor || !state ? null : (
      <div role="toolbar" aria-label={text.toolbar} {...slotAttrsOf('toolbar')}>
        {group('history', [
          toolbarButton('undo', text.undo, '↶', () => editor.chain().focus().undo().run(), undefined, !state.canUndo),
          toolbarButton('redo', text.redo, '↷', () => editor.chain().focus().redo().run(), undefined, !state.canRedo),
        ])}
        {group('text', [
          toolbarButton('bold', text.bold, <strong>B</strong>, () => editor.chain().focus().toggleBold().run(), state.bold),
          toolbarButton('italic', text.italic, <em>I</em>, () => editor.chain().focus().toggleItalic().run(), state.italic),
          toolbarButton('underline', text.underline, <u>U</u>, () => editor.chain().focus().toggleUnderline().run(), state.underline),
          toolbarButton('strike', text.strike, <s>S</s>, () => editor.chain().focus().toggleStrike().run(), state.strike),
        ])}
        {group('blocks', [
          toolbarButton('h1', text.heading1, 'H1', () => editor.chain().focus().toggleHeading({ level: 1 }).run(), state.h1),
          toolbarButton('h2', text.heading2, 'H2', () => editor.chain().focus().toggleHeading({ level: 2 }).run(), state.h2),
          toolbarButton('h3', text.heading3, 'H3', () => editor.chain().focus().toggleHeading({ level: 3 }).run(), state.h3),
          toolbarButton('bullet', text.bulletList, '•', () => editor.chain().focus().toggleBulletList().run(), state.bullet),
          toolbarButton('ordered', text.orderedList, '1.', () => editor.chain().focus().toggleOrderedList().run(), state.ordered),
          toolbarButton('code', text.codeBlock, '</>', () => editor.chain().focus().toggleCodeBlock().run(), state.code),
        ])}
        {group('align', [
          toolbarButton('alignStart', text.alignStart, '⇤', () => editor.chain().focus().unsetTextAlign().run(), state.alignStart),
          toolbarButton('alignCenter', text.alignCenter, '↔', () => editor.chain().focus().setTextAlign('center').run(), state.alignCenter),
          toolbarButton('alignEnd', text.alignEnd, '⇥', () => editor.chain().focus().setTextAlign('end').run(), state.alignEnd),
        ])}
        {group('insert', [
          toolbarButton('link', text.link, '🔗', () => openUrl('link'), state.link),
          toolbarButton('image', text.image, '🖼', () => openUrl('image')),
          toolbarButton('table', text.table, '▦', () => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()),
        ])}
        {hideSource
          ? null
          : group('source', [
              <Button
                key="source"
                type="button"
                size="small"
                appearance="text"
                variant="neutral"
                aria-label={text.source}
                title={text.source}
                pressed={isSource}
                onClick={toggleSource}
                {...slotAttrsOf('toolbarButton')}
              >
                {'</>'}
                {' HTML'}
              </Button>,
            ])}
      </div>
    );

  const urlBar =
    urlMode && !isSource ? (
      <form onSubmit={submitUrl} {...slotAttrsOf('urlBar')}>
        <input type="url" autoFocus value={url} onChange={event => setUrl(event.target.value)} aria-label={text.urlInput} placeholder="https://" {...slotAttrsOf('urlInput')} />
        <Button type="submit" size="small">
          {text.apply}
        </Button>
        {urlMode === 'link' && state?.link ? (
          <Button
            type="button"
            size="small"
            appearance="outlined"
            variant="neutral"
            onClick={() => {
              setUrl('');
              editor?.chain().focus().extendMarkRange('link').unsetLink().run();
              setUrlMode(null);
            }}
          >
            {text.remove}
          </Button>
        ) : null}
        <Button type="button" size="small" appearance="text" variant="neutral" onClick={() => setUrlMode(null)}>
          {text.cancel}
        </Button>
      </form>
    ) : null;

  return (
    <div {...nativeProps} {...rootAttrs} ref={ref} dir={effectiveDir}>
      {toolbar}
      {urlBar}
      {isSource ? (
        <textarea value={source} onChange={event => setSource(event.target.value)} aria-label={text.sourceInput} spellCheck={false} dir="ltr" {...slotAttrsOf('source')} />
      ) : (
        <EditorContent editor={editor} {...slotAttrsOf('content')} />
      )}
    </div>
  );
};

Editor.displayName = 'Editor';
