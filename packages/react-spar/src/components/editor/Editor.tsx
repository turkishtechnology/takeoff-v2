import { useOptionalFieldContext } from '@turkish-technology/spar';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';

import { composeRootAttrs, useSlots } from '../../core';
import { useComponentTheme } from '../../provider';
import { useProviderDirection } from '../../provider-context';
import { Button } from '../button';

import { EditorBase } from './base';
import { DEFAULT_COLORS, DEFAULT_EMOJIS, DEFAULT_FONT_FAMILIES, DEFAULT_FONT_SIZE, DEFAULT_FONT_SIZES, DEFAULT_HEADER_TYPE, DEFAULT_LABELS, DEFAULT_PLACEHOLDER } from './defaults';
import { createExtensions } from './extensions';
import {
  AlignCenterIcon,
  AlignEndIcon,
  AlignJustifyIcon,
  AlignStartIcon,
  BoldIcon,
  BulletListIcon,
  ChevronDownIcon,
  CodeBlockIcon,
  EmojiIcon,
  ImageIcon,
  ItalicIcon,
  LinkIcon,
  NumberedListIcon,
  RedoIcon,
  SourceIcon,
  StrikeIcon,
  TableIcon,
  TextColorIcon,
  UnderlineIcon,
  UndoIcon,
} from './icons';
import type { EditorProps, EditorSlot } from './types';

type Panel = 'link' | 'image' | 'color' | 'emoji';

const unquote = (value: unknown) =>
  typeof value === 'string'
    ? value
        .replace(/^["']|["']$/g, '')
        .split(',')[0]
        ?.trim()
        .replace(/^["']|["']$/g, '')
    : undefined;

/**
 * Editor — a rich text editor with a toolbar and an HTML source view, built on
 * Tiptap (ProseMirror).
 *
 * Spar ships no rich text primitive, so the engine is third-party (the Table /
 * TanStack precedent). Tiptap types stay internal: the public API is HTML in
 * (`value` / `defaultValue`) and HTML out (`onValueChange`). Label, supporting
 * text and error message come from the surrounding `Field`.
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
  const field = useOptionalFieldContext();

  const {
    ref,
    value,
    defaultValue,
    onValueChange,
    placeholder = DEFAULT_PLACEHOLDER,
    readOnly: readOnlyProp,
    disabled: disabledProp,
    invalid: invalidProp,
    maxLength,
    showCounter,
    headerType = DEFAULT_HEADER_TYPE,
    hideSource = false,
    fontFamilies = DEFAULT_FONT_FAMILIES,
    fontSizes = DEFAULT_FONT_SIZES,
    defaultFontSize = DEFAULT_FONT_SIZE,
    colors = DEFAULT_COLORS,
    emojis = DEFAULT_EMOJIS,
    labels,
    classNames: _classNames,
    slotProps: _slotProps,
    dir,
    ...nativeProps
  } = props;

  const readOnly = readOnlyProp ?? field?.readOnly ?? false;
  const disabled = disabledProp ?? field?.disabled ?? false;
  const invalid = invalidProp ?? field?.invalid ?? false;
  const counterVisible = showCounter ?? maxLength !== undefined;

  const { rootAttrs } = composeRootAttrs<EditorProps, EditorSlot>(EditorBase, { ...props, readOnly, disabled, invalid, headerType }, theme, {
    stateAttrs: () => ({
      'data-header-type': headerType,
      'data-invalid': invalid ? '' : undefined,
      'data-disabled': disabled ? '' : undefined,
      'data-readonly': readOnly ? '' : undefined,
    }),
  });

  const text = { ...DEFAULT_LABELS, ...labels };
  const effectiveDir = dir ?? providerDir;
  const extensions = useMemo(() => createExtensions(placeholder, maxLength), [placeholder, maxLength]);

  // Last HTML this editor reported, so a controlled `value` echo is not re-applied.
  const lastEmitted = useRef<string | undefined>(undefined);
  const onValueChangeRef = useRef(onValueChange);
  onValueChangeRef.current = onValueChange;

  const [isSource, setIsSource] = useState(false);
  const [source, setSource] = useState('');
  const [panel, setPanel] = useState<Panel | null>(null);
  const [url, setUrl] = useState('');

  const contentAttributes = {
    'role': 'textbox',
    'aria-multiline': 'true',
    ...(field?.fieldId ? { id: field.fieldId } : {}),
    ...(field?.labelId ? { 'aria-labelledby': field.labelId } : { 'aria-label': text.content }),
    ...(field ? { 'aria-describedby': invalid ? field.errorId : field.descriptionId } : {}),
    ...(invalid ? { 'aria-invalid': 'true' } : {}),
    ...(disabled ? { 'aria-disabled': 'true' } : {}),
    ...(readOnly ? { 'aria-readonly': 'true' } : {}),
    'dir': effectiveDir ?? 'auto',
  };

  const editor = useEditor({
    extensions,
    content: value ?? defaultValue ?? '',
    editable: !readOnly && !disabled,
    // Server render shows nothing for the editing area; the editor mounts on the client.
    immediatelyRender: false,
    editorProps: { attributes: contentAttributes },
    onUpdate: ({ editor: instance }) => {
      const html = instance.isEmpty ? '' : instance.getHTML();
      lastEmitted.current = html;
      onValueChangeRef.current?.(html);
    },
  });

  const attributesKey = JSON.stringify(contentAttributes);
  useEffect(() => {
    editor?.setOptions({ editorProps: { attributes: JSON.parse(attributesKey) as Record<string, string> } });
  }, [editor, attributesKey]);

  useEffect(() => {
    editor?.setEditable(!readOnly && !disabled);
  }, [editor, readOnly, disabled]);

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
            alignCenter: e.isActive({ textAlign: 'center' }),
            alignEnd: e.isActive({ textAlign: 'end' }),
            alignJustify: e.isActive({ textAlign: 'justify' }),
            link: e.isActive('link'),
            code: e.isActive('codeBlock'),
            family: unquote(e.getAttributes('textStyle').fontFamily),
            size: parseInt(String(e.getAttributes('textStyle').fontSize ?? ''), 10) || undefined,
            color: (e.getAttributes('textStyle').color as string | undefined) ?? undefined,
            canUndo: e.can().undo(),
            canRedo: e.can().redo(),
            count: e.storage.characterCount?.characters?.() ?? 0,
          }
        : null,
  });

  const toolbarLocked = disabled || isSource;

  const segment = (key: string, label: string, icon: ReactNode, onClick: () => void, pressed?: boolean, off?: boolean, mirror?: boolean) => (
    <button
      key={key}
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed === undefined ? undefined : pressed}
      disabled={toolbarLocked || off}
      // Keep the editor selection while the button is pressed.
      onMouseDown={event => event.preventDefault()}
      onClick={onClick}
      {...slotAttrsOf('segment')}
      // Direction-bearing glyphs (alignment, undo/redo) flip in RTL.
      data-mirror={mirror ? '' : undefined}
    >
      {icon}
    </button>
  );

  const group = (key: string, children: ReactNode) => (
    <div key={key} role="group" {...slotAttrsOf('group')}>
      {children}
    </div>
  );

  const openPanel = (next: Panel) => {
    if (!editor) return;
    if (next === 'link') setUrl((editor.getAttributes('link').href as string | undefined) ?? '');
    if (next === 'image') setUrl('');
    setPanel(current => (current === next ? null : next));
  };

  const submitUrl = (event: FormEvent) => {
    event.preventDefault();
    if (!editor || (panel !== 'link' && panel !== 'image')) return;
    const href = url.trim();
    if (panel === 'link') {
      if (href) editor.chain().focus().extendMarkRange('link').setLink({ href }).run();
      else editor.chain().focus().extendMarkRange('link').unsetLink().run();
    } else if (href) {
      editor.chain().focus().setImage({ src: href }).run();
    }
    setPanel(null);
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

  const defaultFamily = fontFamilies[0];
  const familyValue = state?.family && fontFamilies.includes(state.family) ? state.family : defaultFamily;
  const sizeValue = state?.size && fontSizes.includes(state.size) ? state.size : defaultFontSize;

  const toolbar =
    readOnly || !editor || !state ? null : (
      <div role="toolbar" aria-label={text.toolbar} {...slotAttrsOf('toolbar')}>
        <div {...slotAttrsOf('typography')}>
          <label {...slotAttrsOf('select')} data-width="family">
            <select
              aria-label={text.fontFamily}
              value={familyValue}
              disabled={toolbarLocked}
              onChange={event => {
                const next = event.target.value;
                if (next === defaultFamily) editor.chain().focus().unsetFontFamily().run();
                else editor.chain().focus().setFontFamily(next).run();
              }}
            >
              {fontFamilies.map(family => (
                <option key={family} value={family}>
                  {family}
                </option>
              ))}
            </select>
            <ChevronDownIcon />
          </label>
          <label {...slotAttrsOf('select')} data-width="size">
            <select
              aria-label={text.fontSize}
              value={sizeValue}
              disabled={toolbarLocked}
              onChange={event => {
                const next = Number(event.target.value);
                if (next === defaultFontSize) editor.chain().focus().unsetFontSize().run();
                else editor.chain().focus().setFontSize(`${next}px`).run();
              }}
            >
              {fontSizes.map(size => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
            <ChevronDownIcon />
          </label>
        </div>
        <div {...slotAttrsOf('operation')}>
          {group('color', [segment('color', text.textColor, <TextColorIcon />, () => openPanel('color'), panel === 'color')])}
          {group('text', [
            segment('bold', text.bold, <BoldIcon />, () => editor.chain().focus().toggleBold().run(), state.bold),
            segment('italic', text.italic, <ItalicIcon />, () => editor.chain().focus().toggleItalic().run(), state.italic),
            segment('underline', text.underline, <UnderlineIcon />, () => editor.chain().focus().toggleUnderline().run(), state.underline),
            segment('strike', text.strike, <StrikeIcon />, () => editor.chain().focus().toggleStrike().run(), state.strike),
          ])}
          {group('lists', [
            segment('bullet', text.bulletList, <BulletListIcon />, () => editor.chain().focus().toggleBulletList().run(), state.bullet),
            segment('ordered', text.orderedList, <NumberedListIcon />, () => editor.chain().focus().toggleOrderedList().run(), state.ordered),
          ])}
          {group('align', [
            segment(
              'alignStart',
              text.alignStart,
              <AlignStartIcon />,
              () => editor.chain().focus().unsetTextAlign().run(),
              !state.alignCenter && !state.alignEnd && !state.alignJustify,
              false,
              true,
            ),
            segment('alignCenter', text.alignCenter, <AlignCenterIcon />, () => editor.chain().focus().setTextAlign('center').run(), state.alignCenter),
            segment('alignEnd', text.alignEnd, <AlignEndIcon />, () => editor.chain().focus().setTextAlign('end').run(), state.alignEnd, false, true),
            segment('alignJustify', text.alignJustify, <AlignJustifyIcon />, () => editor.chain().focus().setTextAlign('justify').run(), state.alignJustify),
          ])}
          {group('insert', [
            segment('emoji', text.emoji, <EmojiIcon />, () => openPanel('emoji'), panel === 'emoji'),
            segment('image', text.image, <ImageIcon />, () => openPanel('image'), panel === 'image'),
            segment('link', text.link, <LinkIcon />, () => openPanel('link'), state.link || panel === 'link'),
          ])}
          {group('blocks', [
            segment('h1', text.heading1, <span aria-hidden="true">H1</span>, () => editor.chain().focus().toggleHeading({ level: 1 }).run(), state.h1),
            segment('h2', text.heading2, <span aria-hidden="true">H2</span>, () => editor.chain().focus().toggleHeading({ level: 2 }).run(), state.h2),
            segment('h3', text.heading3, <span aria-hidden="true">H3</span>, () => editor.chain().focus().toggleHeading({ level: 3 }).run(), state.h3),
            segment('code', text.codeBlock, <CodeBlockIcon />, () => editor.chain().focus().toggleCodeBlock().run(), state.code),
            segment('table', text.table, <TableIcon />, () => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()),
          ])}
          {group('history', [
            segment('undo', text.undo, <UndoIcon />, () => editor.chain().focus().undo().run(), undefined, !state.canUndo, true),
            segment('redo', text.redo, <RedoIcon />, () => editor.chain().focus().redo().run(), undefined, !state.canRedo, true),
          ])}
          {hideSource
            ? null
            : group('source', [
                <button
                  key="source"
                  type="button"
                  aria-label={text.source}
                  title={text.source}
                  aria-pressed={isSource}
                  disabled={disabled}
                  onClick={toggleSource}
                  {...slotAttrsOf('segment')}
                >
                  <SourceIcon />
                </button>,
              ])}
        </div>
      </div>
    );

  const panelNode = (() => {
    if (!editor || isSource || !panel || readOnly) return null;
    if (panel === 'link' || panel === 'image') {
      return (
        <form onSubmit={submitUrl} {...slotAttrsOf('urlBar')}>
          <input type="url" autoFocus value={url} onChange={event => setUrl(event.target.value)} aria-label={text.urlInput} placeholder="https://" {...slotAttrsOf('urlInput')} />
          <Button type="submit" size="small">
            {text.apply}
          </Button>
          {panel === 'link' && state?.link ? (
            <Button
              type="button"
              size="small"
              appearance="outlined"
              variant="neutral"
              onClick={() => {
                setUrl('');
                editor.chain().focus().extendMarkRange('link').unsetLink().run();
                setPanel(null);
              }}
            >
              {text.remove}
            </Button>
          ) : null}
          <Button type="button" size="small" appearance="text" variant="neutral" onClick={() => setPanel(null)}>
            {text.cancel}
          </Button>
        </form>
      );
    }
    if (panel === 'color') {
      return (
        <div role="group" aria-label={text.colors} {...slotAttrsOf('panel')}>
          {colors.map(color => (
            <button
              key={color}
              type="button"
              aria-label={color}
              aria-pressed={state?.color?.toLowerCase() === color.toLowerCase()}
              data-kind="color"
              style={{ backgroundColor: color }}
              onMouseDown={event => event.preventDefault()}
              onClick={() => {
                editor.chain().focus().setColor(color).run();
                setPanel(null);
              }}
              {...slotAttrsOf('panelItem')}
            />
          ))}
          <button
            type="button"
            data-kind="reset"
            onMouseDown={event => event.preventDefault()}
            onClick={() => {
              editor.chain().focus().unsetColor().run();
              setPanel(null);
            }}
            {...slotAttrsOf('panelItem')}
          >
            {text.resetColor}
          </button>
        </div>
      );
    }
    return (
      <div role="group" aria-label={text.emojis} {...slotAttrsOf('panel')}>
        {emojis.map(emoji => (
          <button
            key={emoji}
            type="button"
            data-kind="emoji"
            onMouseDown={event => event.preventDefault()}
            onClick={() => {
              editor.chain().focus().insertContent(emoji).run();
              setPanel(null);
            }}
            {...slotAttrsOf('panelItem')}
          >
            {emoji}
          </button>
        ))}
      </div>
    );
  })();

  return (
    <div {...nativeProps} {...rootAttrs} ref={ref} dir={effectiveDir}>
      {toolbar}
      {panelNode}
      <div {...slotAttrsOf('body')}>
        {isSource ? (
          <textarea
            value={source}
            onChange={event => setSource(event.target.value)}
            aria-label={text.sourceInput}
            spellCheck={false}
            dir="ltr"
            disabled={disabled}
            {...slotAttrsOf('source')}
          />
        ) : (
          <EditorContent editor={editor} {...slotAttrsOf('content')} />
        )}
        {counterVisible ? (
          <div aria-live="off" {...slotAttrsOf('counter')}>
            {state?.count ?? 0}
            {maxLength !== undefined ? `/${maxLength}` : null}
          </div>
        ) : null}
      </div>
    </div>
  );
};

Editor.displayName = 'Editor';
