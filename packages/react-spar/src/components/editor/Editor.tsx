import { useOptionalFieldContext } from '@turkish-technology/spar';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type MutableRefObject, type ReactNode } from 'react';

import { composeRootAttrs, useSlots } from '../../core';
import { useComponentTheme } from '../../provider';
import { useProviderDirection } from '../../provider-context';
import { Button } from '../button';

import { EditorBase } from './base';
import {
  DEFAULT_BACKGROUND_COLORS,
  DEFAULT_COLORS,
  DEFAULT_EMOJIS,
  DEFAULT_FONT_FAMILIES,
  DEFAULT_FONT_SIZE,
  DEFAULT_FONT_SIZES,
  DEFAULT_HEADER_TYPE,
  DEFAULT_LABELS,
  DEFAULT_PLACEHOLDER,
} from './defaults';
import { createExtensions, MAX_INDENT, type LengthLimit } from './extensions';
import { isEmbedAllowed, normalizeEmbedHosts, toEmbedUrl } from './embed';
import { prepareHtml } from './sanitize';
import {
  AlignCenterIcon,
  AlignEndIcon,
  AlignJustifyIcon,
  AlignStartIcon,
  BoldIcon,
  BulletListIcon,
  ChevronDownIcon,
  CodeBlockIcon,
  CellColorIcon,
  ColumnAfterIcon,
  ColumnBeforeIcon,
  ColumnDeleteIcon,
  EmbedIcon,
  EmojiIcon,
  FullscreenIcon,
  HighlightIcon,
  IndentIcon,
  ImageIcon,
  ItalicIcon,
  LinkIcon,
  NumberedListIcon,
  OutdentIcon,
  RedoIcon,
  RowAfterIcon,
  RowBeforeIcon,
  RowDeleteIcon,
  SourceIcon,
  StrikeIcon,
  SubscriptIcon,
  SuperscriptIcon,
  TableDeleteIcon,
  TableIcon,
  TextColorIcon,
  UnderlineIcon,
  UndoIcon,
} from './icons';
import type { EditorExtension, EditorProps, EditorSlot, EditorToolbar, EditorToolbarCustomItem, EditorToolbarItem, EditorToolbarTool } from './types';

type Panel = 'link' | 'image' | 'color' | 'highlight' | 'cellColor' | 'emoji' | 'embed';

const unquote = (value: unknown) =>
  typeof value === 'string'
    ? value
        .replace(/^["']|["']$/g, '')
        .split(',')[0]
        ?.trim()
        .replace(/^["']|["']$/g, '')
    : undefined;

type TiptapEditor = NonNullable<ReturnType<typeof useEditor>>;

/**
 * Apply HTML from outside the typing path (`value`, the source view). `maxLength` only guards
 * typing and pasting, so over-limit content is shown (counter `10/5`) and can be trimmed, never
 * silently dropped.
 */
const setContentUnlimited = (editor: TiptapEditor, limit: LengthLimit, html: string, emitUpdate: boolean) => {
  limit.lifted = true;
  editor.commands.setContent(html, { emitUpdate });
  limit.lifted = false;
};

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
const NO_HOSTS: string[] = [];
const NO_EXTENSIONS: EditorExtension[] = [];

/** The toolbar shown when `toolbar` is not set. `embed`, `source` and `fullscreen` follow their own props. */
const DEFAULT_TOOLBAR: EditorToolbar = [
  ['fontFamily', 'fontSize'],
  ['textColor', 'highlight'],
  ['bold', 'italic', 'underline', 'strike', 'subscript', 'superscript'],
  ['outdent', 'indent'],
  ['bulletList', 'orderedList'],
  ['alignStart', 'alignCenter', 'alignEnd', 'alignJustify'],
  ['emoji', 'image', 'link', 'embed'],
  ['heading1', 'heading2', 'heading3', 'codeBlock', 'table'],
  ['undo', 'redo'],
  ['source'],
  ['fullscreen'],
];

const extensionNames = (extensions: readonly EditorExtension[] = NO_EXTENSIONS) => extensions.map(extension => extension.name).join(',');

const EditorImpl = (props: EditorProps & { htmlRef: MutableRefObject<string> }) => {
  const theme = useComponentTheme('Editor');
  const slotAttrsOf = useSlots(EditorBase, theme, props);
  const providerDir = useProviderDirection();
  const field = useOptionalFieldContext();

  const {
    htmlRef: currentHtml,
    ref,
    value,
    defaultValue: _defaultValue,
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
    backgroundColors = DEFAULT_BACKGROUND_COLORS,
    emojis = DEFAULT_EMOJIS,
    labels,
    name,
    isImageSourceAllowed,
    embedHosts: embedHostsProp = NO_HOSTS,
    showFullscreen,
    toolbar: toolbarProp,
    extensions: extraExtensions = NO_EXTENSIONS,
    onEditorReady,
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
  const colorNames = { ...DEFAULT_LABELS.colorNames, ...labels?.colorNames };
  const allowImage = useRef(isImageSourceAllowed);
  allowImage.current = isImageSourceAllowed;
  // Compared by content: an inline `embedHosts={[...]}` must not rebuild the editor on every render.
  const hostsKey = embedHostsProp.join('\n');
  const embedHosts = useMemo(() => normalizeEmbedHosts(embedHostsProp), [hostsKey]);
  const clean = (html: string) => prepareHtml(html, { allowImage: allowImage.current, embedHosts });
  const effectiveDir = dir ?? providerDir;
  // `maxLength` lives in a mutable holder read by the limit plugin. The placeholder decoration is
  // cached by Tiptap, so a new `placeholder` rebuilds the editor from the current HTML instead.
  const limit = useRef<LengthLimit>({ max: maxLength, lifted: false }).current;
  limit.max = maxLength;
  // Compared by name, like the hosts: an inline `extensions={[...]}` must not rebuild the editor either.
  const extraKey = extensionNames(extraExtensions);
  const extensions = useMemo(() => createExtensions(placeholder, limit, embedHosts, extraExtensions), [placeholder, limit, embedHosts, extraKey]);
  const layout = toolbarProp || DEFAULT_TOOLBAR;
  const customItems = layout.flat().filter((entry): entry is EditorToolbarCustomItem => typeof entry !== 'string');
  // A custom toolbar turns full screen on by listing it; the default one follows `showFullscreen`.
  const fullscreenOn = toolbarProp ? toolbarProp.some(entries => entries.includes('fullscreen')) : Boolean(showFullscreen) && toolbarProp !== false;
  const onEditorReadyRef = useRef(onEditorReady);
  onEditorReadyRef.current = onEditorReady;

  // Last HTML this editor reported, so a controlled `value` echo is not re-applied.
  const lastEmitted = useRef<string | undefined>(undefined);
  const quiet = useRef(false);
  // Latest HTML, used as the initial content when the editor is rebuilt.
  const onValueChangeRef = useRef(onValueChange);
  onValueChangeRef.current = onValueChange;

  const [isSource, setIsSource] = useState(false);
  const [source, setSource] = useState('');
  const [panel, setPanel] = useState<Panel | null>(null);
  const [url, setUrl] = useState('');
  const [alt, setAlt] = useState('');
  const [embedError, setEmbedError] = useState(false);
  // Full screen uses the browser's Fullscreen API (top layer: immune to transformed ancestors, only the
  // editor stays reachable). Where it is missing (iPhone), a fixed-position dialog with a focus trap is used.
  const [fullscreen, setFullscreen] = useState<'native' | 'fallback' | null>(null);
  const isFullscreen = fullscreen !== null;
  const rootRef = useRef<HTMLDivElement | null>(null);
  const setRoot = useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) (ref as MutableRefObject<HTMLDivElement | null>).current = node;
    },
    [ref],
  );
  const [htmlState, setHtmlState] = useState(currentHtml.current);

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

  const pasteFilter = (html: string) => prepareHtml(html, { allowImage: allowImage.current, embedHosts });
  const editor = useEditor({
    extensions,
    content: clean(currentHtml.current),
    editable: !readOnly && !disabled,
    // Server render shows nothing for the editing area; the editor mounts on the client.
    immediatelyRender: false,
    editorProps: { attributes: contentAttributes, transformPastedHTML: pasteFilter },
    onUpdate: ({ editor: instance }) => {
      if (quiet.current) return;
      const html = instance.isEmpty ? '' : instance.getHTML();
      lastEmitted.current = html;
      currentHtml.current = html;
      setHtmlState(html);
      onValueChangeRef.current?.(html);
    },
  });

  useEffect(() => {
    if (editor) onEditorReadyRef.current?.(editor);
  }, [editor]);

  const attributesKey = JSON.stringify(contentAttributes);
  useEffect(() => {
    editor?.setOptions({ editorProps: { attributes: JSON.parse(attributesKey) as Record<string, string>, transformPastedHTML: pasteFilter } });
  }, [editor, attributesKey]);

  // setEditable emits `update` (which also wakes the toolbar state). It is not a user edit, so
  // it must not reach `onValueChange`, or a form turns dirty on mount.
  useEffect(() => {
    if (!editor) return;
    quiet.current = true;
    editor.setEditable(!readOnly && !disabled);
    quiet.current = false;
  }, [editor, readOnly, disabled]);

  const focusFullscreenButton = () => toolbarRef.current?.querySelector<HTMLElement>('[data-tool="fullscreen"]')?.focus();

  const toggleFullscreen = () => {
    const root = rootRef.current;
    if (fullscreen === 'native') {
      document.exitFullscreen().catch(() => {});
      return;
    }
    if (fullscreen === 'fallback') {
      setFullscreen(null);
      return;
    }
    if (root && document.fullscreenEnabled && root.requestFullscreen) {
      root.requestFullscreen().catch(() => setFullscreen('fallback'));
    } else {
      setFullscreen('fallback');
    }
  };

  // Native full screen can also end from the browser (Escape), so follow the document.
  useEffect(() => {
    if (!fullscreenOn) return;
    const onChange = (event: Event) => {
      if (event.target !== rootRef.current) return;
      const on = document.fullscreenElement === rootRef.current;
      setFullscreen(on ? 'native' : null);
      if (!on) focusFullscreenButton();
    };
    document.addEventListener('fullscreenchange', onChange);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      if (document.fullscreenElement === rootRef.current) document.exitFullscreen().catch(() => {});
    };
  }, [fullscreenOn]);

  // The fixed-position fallback covers the page: lock its scroll and let Escape leave.
  useEffect(() => {
    if (fullscreen !== 'fallback') return;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      setFullscreen(null);
      focusFullscreenButton();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [fullscreen]);

  // Read-only has no toolbar, so it cannot stay in source mode (the textarea would stay writable).
  useEffect(() => {
    if (readOnly) setIsSource(false);
  }, [readOnly]);

  // Controlled value: apply external changes only.
  useEffect(() => {
    if (!editor || value === undefined || value === lastEmitted.current) return;
    currentHtml.current = value;
    setHtmlState(value);
    const next = clean(value);
    if (next !== (editor.isEmpty ? '' : editor.getHTML())) setContentUnlimited(editor, limit, next, false);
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
            table: e.isActive('table'),
            inList: e.isActive('listItem'),
            sub: e.isActive('subscript'),
            sup: e.isActive('superscript'),
            highlight: (e.getAttributes('textStyle').backgroundColor as string | undefined) ?? undefined,
            indent: Number(e.getAttributes('paragraph').indent ?? e.getAttributes('heading').indent ?? 0),
            cellColor: (e.getAttributes('tableCell').backgroundColor as string | undefined) ?? undefined,
            code: e.isActive('codeBlock'),
            family: unquote(e.getAttributes('textStyle').fontFamily),
            size: parseInt(String(e.getAttributes('textStyle').fontSize ?? ''), 10) || undefined,
            color: (e.getAttributes('textStyle').color as string | undefined) ?? undefined,
            canUndo: e.can().undo(),
            canRedo: e.can().redo(),
            count: e.storage.characterCount?.characters?.() ?? 0,
            // Wakes the toolbar when a custom button's pressed or disabled state changes.
            custom: customItems.map(entry => `${entry.isActive?.(e)}${entry.isDisabled?.(e)}`).join(),
          }
        : null,
  });

  // One tab stop for the whole toolbar; arrow keys, Home and End move between the controls.
  const toolbarRef = useRef<HTMLDivElement>(null);
  const toolbarControls = () =>
    Array.from(toolbarRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), select:not(:disabled)') ?? []).sort((x, y) =>
      x.compareDocumentPosition(y) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
    );
  const onToolbarKeyDown = (event: KeyboardEvent) => {
    const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    const controls = toolbarControls();
    const index = controls.indexOf(event.target as HTMLElement);
    if (index < 0) return;
    const rtl = (toolbarRef.current && getComputedStyle(toolbarRef.current).direction === 'rtl') || false;
    const step = event.key === 'ArrowRight' ? (rtl ? -1 : 1) : event.key === 'ArrowLeft' ? (rtl ? 1 : -1) : 0;
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? controls.length - 1 : (index + step + controls.length) % controls.length;
    event.preventDefault();
    controls[next]?.focus();
  };
  // The control that was focused last (else the first) is the tab stop; the rest are tabindex -1.
  const rovingTarget = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    const controls = toolbarControls();
    const current = controls.find(control => control === rovingTarget.current) ?? controls[0];
    for (const control of controls) control.tabIndex = control === current ? 0 : -1;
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
      data-tool={key}
      // Direction-bearing glyphs (alignment, undo/redo) flip in RTL.
      data-mirror={mirror ? '' : undefined}
    >
      {icon}
    </button>
  );

  const group = (key: string, children: ReactNode, label?: string) => (
    <div key={key} role="group" aria-label={label} {...slotAttrsOf('group')}>
      {children}
    </div>
  );

  const openPanel = (next: Panel) => {
    if (!editor) return;
    if (next === 'link') setUrl((editor.getAttributes('link').href as string | undefined) ?? '');
    if (next === 'image') {
      setUrl('');
      setAlt('');
    }
    if (next === 'embed') {
      setUrl('');
      setEmbedError(false);
    }
    setPanel(current => (current === next ? null : next));
  };

  const submitUrl = () => {
    if (!editor) return;
    if (panel === 'embed') {
      const src = toEmbedUrl(url);
      if (!src || !isEmbedAllowed(src, embedHosts)) {
        setEmbedError(true);
        return;
      }
      editor
        .chain()
        .focus()
        .insertContent({ type: 'embed', attrs: { src, width: '560', height: '315', title: text.embed } })
        .run();
      setPanel(null);
      return;
    }
    if (panel !== 'link' && panel !== 'image') return;
    const href = url.trim();
    if (panel === 'link') {
      if (href) editor.chain().focus().extendMarkRange('link').setLink({ href }).run();
      else editor.chain().focus().extendMarkRange('link').unsetLink().run();
    } else if (href && (allowImage.current?.(href) ?? true)) {
      editor.chain().focus().setImage({ src: href, alt: alt.trim() }).run();
    }
    setPanel(null);
  };

  // In a list item, indent nests it; elsewhere it steps the paragraph / heading indent.
  const changeIndent = (delta: 1 | -1) => {
    if (!editor) return;
    if (editor.isActive('listItem')) {
      if (delta > 0) editor.chain().focus().sinkListItem('listItem').run();
      else editor.chain().focus().liftListItem('listItem').run();
      return;
    }
    editor
      .chain()
      .focus()
      .command(({ tr, state }) => {
        state.doc.nodesBetween(state.selection.from, state.selection.to, (node, pos) => {
          if (node.type.name !== 'paragraph' && node.type.name !== 'heading') return;
          const next = Math.min(MAX_INDENT, Math.max(0, Number(node.attrs.indent ?? 0) + delta));
          if (next !== node.attrs.indent) tr.setNodeMarkup(pos, undefined, { ...node.attrs, indent: next });
        });
        return true;
      })
      .run();
  };

  const toggleSource = () => {
    if (!editor) return;
    if (!isSource) {
      setSource(editor.isEmpty ? '' : editor.getHTML());
      setIsSource(true);
      return;
    }
    // Back to visual: parse the HTML through the schema (normalises and drops unsupported markup).
    setIsSource(false);
  };

  const defaultFamily = fontFamilies[0];
  const familyValue = state?.family && fontFamilies.includes(state.family) ? state.family : defaultFamily;
  const sizeValue = state?.size && fontSizes.includes(state.size) ? state.size : defaultFontSize;

  let toolbar: ReactNode = null;
  if (!readOnly && editor && state && toolbarProp !== false) {
    const isSelect = (entry: EditorToolbarItem) => entry === 'fontFamily' || entry === 'fontSize';
    // Built-in controls by name. `data-tool` keeps the short keys it has always had.
    const tools: Record<EditorToolbarTool, ReactNode> = {
      fontFamily: (
        <label key="fontFamily" {...slotAttrsOf('select')} data-width="family">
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
      ),
      fontSize: (
        <label key="fontSize" {...slotAttrsOf('select')} data-width="size">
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
      ),
      textColor: segment('color', text.textColor, <TextColorIcon />, () => openPanel('color'), panel === 'color'),
      highlight: segment('highlight', text.highlight, <HighlightIcon />, () => openPanel('highlight'), panel === 'highlight' || Boolean(state.highlight)),
      bold: segment('bold', text.bold, <BoldIcon />, () => editor.chain().focus().toggleBold().run(), state.bold),
      italic: segment('italic', text.italic, <ItalicIcon />, () => editor.chain().focus().toggleItalic().run(), state.italic),
      underline: segment('underline', text.underline, <UnderlineIcon />, () => editor.chain().focus().toggleUnderline().run(), state.underline),
      strike: segment('strike', text.strike, <StrikeIcon />, () => editor.chain().focus().toggleStrike().run(), state.strike),
      subscript: segment('subscript', text.subscript, <SubscriptIcon />, () => editor.chain().focus().unsetSuperscript().toggleSubscript().run(), state.sub),
      superscript: segment('superscript', text.superscript, <SuperscriptIcon />, () => editor.chain().focus().unsetSubscript().toggleSuperscript().run(), state.sup),
      outdent: segment('outdent', text.outdent, <OutdentIcon />, () => changeIndent(-1), undefined, !state.indent && !state.inList, true),
      indent: segment('indent', text.indent, <IndentIcon />, () => changeIndent(1), undefined, false, true),
      bulletList: segment('bullet', text.bulletList, <BulletListIcon />, () => editor.chain().focus().toggleBulletList().run(), state.bullet, false, true),
      orderedList: segment('ordered', text.orderedList, <NumberedListIcon />, () => editor.chain().focus().toggleOrderedList().run(), state.ordered, false, true),
      alignStart: segment(
        'alignStart',
        text.alignStart,
        <AlignStartIcon />,
        () => editor.chain().focus().unsetTextAlign().run(),
        !state.alignCenter && !state.alignEnd && !state.alignJustify,
        false,
        true,
      ),
      alignCenter: segment('alignCenter', text.alignCenter, <AlignCenterIcon />, () => editor.chain().focus().setTextAlign('center').run(), state.alignCenter),
      alignEnd: segment('alignEnd', text.alignEnd, <AlignEndIcon />, () => editor.chain().focus().setTextAlign('end').run(), state.alignEnd, false, true),
      alignJustify: segment('alignJustify', text.alignJustify, <AlignJustifyIcon />, () => editor.chain().focus().setTextAlign('justify').run(), state.alignJustify),
      emoji: segment('emoji', text.emoji, <EmojiIcon />, () => openPanel('emoji'), panel === 'emoji'),
      image: segment('image', text.image, <ImageIcon />, () => openPanel('image'), panel === 'image'),
      link: segment('link', text.link, <LinkIcon />, () => openPanel('link'), state.link || panel === 'link'),
      heading1: segment('h1', text.heading1, <span aria-hidden="true">H1</span>, () => editor.chain().focus().toggleHeading({ level: 1 }).run(), state.h1),
      heading2: segment('h2', text.heading2, <span aria-hidden="true">H2</span>, () => editor.chain().focus().toggleHeading({ level: 2 }).run(), state.h2),
      heading3: segment('h3', text.heading3, <span aria-hidden="true">H3</span>, () => editor.chain().focus().toggleHeading({ level: 3 }).run(), state.h3),
      codeBlock: segment('code', text.codeBlock, <CodeBlockIcon />, () => editor.chain().focus().toggleCodeBlock().run(), state.code),
      table: segment('table', text.table, <TableIcon />, () => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()),
      undo: segment('undo', text.undo, <UndoIcon />, () => editor.chain().focus().undo().run(), undefined, !state.canUndo, true),
      redo: segment('redo', text.redo, <RedoIcon />, () => editor.chain().focus().redo().run(), undefined, !state.canRedo, true),
      embed: embedHosts.length ? segment('embed', text.embed, <EmbedIcon />, () => openPanel('embed'), panel === 'embed') : null,
      source: hideSource ? null : (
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
        </button>
      ),
      fullscreen: fullscreenOn ? segment('fullscreen', text.fullscreen, <FullscreenIcon />, toggleFullscreen, isFullscreen) : null,
    };
    const item = (entry: EditorToolbarItem) =>
      typeof entry === 'string' ? tools[entry] : segment(entry.id, entry.label, entry.icon, () => entry.onSelect(editor), entry.isActive?.(editor), entry.isDisabled?.(editor));
    const tableTools = state.table
      ? group(
          'tableTools',
          [
            segment('tableAddRowBefore', text.tableAddRowBefore, <RowBeforeIcon />, () => editor.chain().focus().addRowBefore().run()),
            segment('tableAddRowAfter', text.tableAddRowAfter, <RowAfterIcon />, () => editor.chain().focus().addRowAfter().run()),
            segment('tableCellColor', text.tableCellColor, <CellColorIcon />, () => openPanel('cellColor'), panel === 'cellColor' || Boolean(state.cellColor)),
            segment('tableDeleteRow', text.tableDeleteRow, <RowDeleteIcon />, () => editor.chain().focus().deleteRow().run()),
            segment('tableAddColumnBefore', text.tableAddColumnBefore, <ColumnBeforeIcon />, () => editor.chain().focus().addColumnBefore().run(), undefined, false, true),
            segment('tableAddColumnAfter', text.tableAddColumnAfter, <ColumnAfterIcon />, () => editor.chain().focus().addColumnAfter().run(), undefined, false, true),
            segment('tableDeleteColumn', text.tableDeleteColumn, <ColumnDeleteIcon />, () => editor.chain().focus().deleteColumn().run()),
            segment('tableDelete', text.tableDelete, <TableDeleteIcon />, () => editor.chain().focus().deleteTable().run()),
          ],
          text.tableTools,
        )
      : null;
    const selects = layout.flat().filter(isSelect).map(item);
    const groups = layout.flatMap((entries, index) => {
      const children = entries
        .filter(entry => !isSelect(entry))
        .map(item)
        .filter(Boolean);
      return [children.length ? group(String(index), children) : null, entries.includes('table') ? tableTools : null];
    });
    toolbar = (
      <div
        role="toolbar"
        aria-label={text.toolbar}
        ref={toolbarRef}
        onKeyDown={onToolbarKeyDown}
        onFocus={event => {
          rovingTarget.current = event.target as HTMLElement;
        }}
        {...slotAttrsOf('toolbar')}
      >
        {selects.length ? <div {...slotAttrsOf('typography')}>{selects}</div> : null}
        {groups.some(Boolean) ? <div {...slotAttrsOf('operation')}>{groups}</div> : null}
      </div>
    );
  }

  // Escape closes the open panel and puts focus back on the button that opened it.
  const closeOnEscape = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    const opener = panel ? toolbarRef.current?.querySelector<HTMLElement>(`[data-tool="${panel}"]`) : null;
    setPanel(null);
    if (opener) opener.focus();
    else editor?.commands.focus();
  };

  // Fallback full screen: keep Tab inside the editor.
  const trapTab = (event: KeyboardEvent) => {
    if (event.key !== 'Tab' || !rootRef.current) return;
    const focusable = Array.from(
      rootRef.current.querySelectorAll<HTMLElement>('button:not(:disabled), select:not(:disabled), input:not(:disabled), textarea:not(:disabled), [contenteditable="true"]'),
    ).filter(element => element.tabIndex >= 0);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const panelNode = (() => {
    if (!editor || isSource || !panel || readOnly) return null;
    if (panel === 'link' || panel === 'image' || panel === 'embed') {
      return (
        // A <div>, not a <form>: the editor may sit inside the app's own form, and forms cannot nest.
        <div {...slotAttrsOf('urlBar')} onKeyDown={closeOnEscape}>
          <input
            type="url"
            autoFocus
            value={url}
            onChange={event => {
              setUrl(event.target.value);
              setEmbedError(false);
            }}
            onKeyDown={event => {
              if (event.key === 'Enter') {
                event.preventDefault();
                submitUrl();
              }
            }}
            aria-label={panel === 'embed' ? text.embedUrl : text.urlInput}
            aria-invalid={panel === 'embed' && embedError ? 'true' : undefined}
            placeholder="https://"
            {...slotAttrsOf('urlInput')}
          />
          {panel === 'embed' && embedError ? <span role="alert">{text.embedRefused}</span> : null}
          {panel === 'image' ? (
            <input
              type="text"
              value={alt}
              onChange={event => setAlt(event.target.value)}
              onKeyDown={event => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  submitUrl();
                }
              }}
              aria-label={text.imageAlt}
              placeholder={text.imageAlt}
              {...slotAttrsOf('urlInput')}
            />
          ) : null}
          <Button type="button" size="small" onClick={submitUrl}>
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
        </div>
      );
    }
    if (panel === 'color' || panel === 'highlight' || panel === 'cellColor') {
      const current = panel === 'color' ? state?.color : panel === 'highlight' ? state?.highlight : state?.cellColor;
      const apply = (color: string | null) => {
        const chain = editor.chain().focus();
        if (panel === 'color') (color ? chain.setColor(color) : chain.unsetColor()).run();
        else if (panel === 'highlight') (color ? chain.setBackgroundColor(color) : chain.unsetBackgroundColor()).run();
        else chain.setCellAttribute('backgroundColor', color).run();
        setPanel(null);
      };
      return (
        <div
          role="group"
          aria-label={panel === 'color' ? text.colors : panel === 'highlight' ? text.highlight : text.tableCellColor}
          onKeyDown={closeOnEscape}
          {...slotAttrsOf('panel')}
        >
          {(panel === 'color' ? colors : backgroundColors).map(color => (
            <button
              key={color}
              type="button"
              aria-label={colorNames[color] ?? colorNames[color.toUpperCase()] ?? color}
              aria-pressed={current?.toLowerCase() === color.toLowerCase()}
              data-kind="color"
              style={{ backgroundColor: color }}
              onMouseDown={event => event.preventDefault()}
              onClick={() => apply(color)}
              {...slotAttrsOf('panelItem')}
            />
          ))}
          <button type="button" data-kind="reset" onMouseDown={event => event.preventDefault()} onClick={() => apply(null)} {...slotAttrsOf('panelItem')}>
            {panel === 'color' ? text.resetColor : text.resetHighlight}
          </button>
        </div>
      );
    }
    return (
      <div role="group" aria-label={text.emojis} onKeyDown={closeOnEscape} {...slotAttrsOf('panel')}>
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
    <div
      {...nativeProps}
      {...rootAttrs}
      ref={setRoot}
      dir={effectiveDir}
      data-fullscreen={isFullscreen ? '' : undefined}
      {...(fullscreen === 'fallback' ? { 'role': 'dialog', 'aria-modal': true, 'aria-label': text.fullscreen, 'onKeyDown': trapTab } : {})}
    >
      {toolbar}
      {panelNode}
      {name ? <input type="hidden" name={name} value={htmlState} disabled={disabled} /> : null}
      <div {...slotAttrsOf('body')}>
        {isSource ? (
          <textarea
            value={source}
            onChange={event => {
              setSource(event.target.value);
              // Keep the document (and `onValueChange`) in step while typing, through the schema,
              // so a form submitted from source mode never loses the edit.
              if (editor) setContentUnlimited(editor, limit, clean(event.target.value), true);
            }}
            aria-label={text.sourceInput}
            spellCheck={false}
            dir="ltr"
            disabled={disabled}
            readOnly={readOnly}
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

/**
 * The placeholder decoration is cached inside Tiptap, so a new `placeholder` rebuilds the editing
 * surface (keyed) from the latest HTML held in `htmlRef`.
 */
export const Editor = (props: EditorProps) => {
  const htmlRef = useRef<string>(props.value ?? props.defaultValue ?? '');
  return <EditorImpl key={`${props.placeholder ?? DEFAULT_PLACEHOLDER}|${(props.embedHosts ?? []).join(',')}|${extensionNames(props.extensions)}`} {...props} htmlRef={htmlRef} />;
};

Editor.displayName = 'Editor';
