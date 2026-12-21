import { useEditorState } from '@tiptap/react';
import { useLayoutEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type ReactNode } from 'react';

import { Button } from '../button';

import { useEditorContext } from './context';
import {
  DEFAULT_BACKGROUND_COLORS,
  DEFAULT_COLORS,
  DEFAULT_EMOJIS,
  DEFAULT_FONT_FAMILIES,
  DEFAULT_FONT_SIZE,
  DEFAULT_FONT_SIZES,
  DEFAULT_HEADER_TYPE,
  DEFAULT_TOOLS,
} from './defaults';
import { isEmbedAllowed, toEmbedUrl } from './embed';
import { MAX_INDENT } from './extensions';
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
import type { EditorToolbarCustomItem, EditorToolbarItem, EditorToolbarProps, EditorToolbarTool } from './types';

type Panel = 'link' | 'image' | 'color' | 'highlight' | 'cellColor' | 'emoji' | 'embed';

const unquote = (value: unknown) =>
  typeof value === 'string'
    ? value
        .replace(/^["']|["']$/g, '')
        .split(',')[0]
        ?.trim()
        .replace(/^["']|["']$/g, '')
    : undefined;

/**
 * Editor.Toolbar — the formatting toolbar and the panels its buttons open (link, image, colours,
 * emoji, embed). It renders nothing while the editor is read-only. Place it before or after
 * `Editor.Content`, or leave it out for an editor without a toolbar.
 */
export const EditorToolbar = (props: EditorToolbarProps) => {
  const {
    headerType = DEFAULT_HEADER_TYPE,
    tools: layout = DEFAULT_TOOLS,
    fontFamilies = DEFAULT_FONT_FAMILIES,
    fontSizes = DEFAULT_FONT_SIZES,
    defaultFontSize = DEFAULT_FONT_SIZE,
    colors = DEFAULT_COLORS,
    backgroundColors = DEFAULT_BACKGROUND_COLORS,
    emojis = DEFAULT_EMOJIS,
    className,
    onKeyDown,
    onFocus,
    ref,
    ...nativeProps
  } = props;
  const {
    editor,
    slot: slotAttrsOf,
    text,
    colorNames,
    disabled,
    readOnly,
    embedHosts,
    allowImage,
    isSource,
    toggleSource,
    isFullscreen,
    toggleFullscreen,
  } = useEditorContext('Editor.Toolbar');
  const customItems = layout.flat().filter((entry): entry is EditorToolbarCustomItem => typeof entry !== 'string');

  const [panel, setPanel] = useState<Panel | null>(null);
  const [url, setUrl] = useState('');
  const [alt, setAlt] = useState('');
  const [embedError, setEmbedError] = useState(false);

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
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const toolbarControls = () =>
    Array.from(toolbarRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), select:not(:disabled)') ?? []).sort((x, y) =>
      x.compareDocumentPosition(y) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
    );
  const onToolbarKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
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

  const defaultFamily = fontFamilies[0];
  const familyValue = state?.family && fontFamilies.includes(state.family) ? state.family : defaultFamily;
  const sizeValue = state?.size && fontSizes.includes(state.size) ? state.size : defaultFontSize;

  let toolbar: ReactNode = null;
  if (!readOnly && editor && state) {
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
      source: (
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
      fullscreen: segment('fullscreen', text.fullscreen, <FullscreenIcon />, toggleFullscreen, isFullscreen),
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
    const toolbarAttrs = slotAttrsOf('toolbar');
    toolbar = (
      <div
        {...nativeProps}
        role="toolbar"
        aria-label={text.toolbar}
        ref={node => {
          toolbarRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        onKeyDown={onToolbarKeyDown}
        onFocus={(event: FocusEvent<HTMLDivElement>) => {
          onFocus?.(event);
          rovingTarget.current = event.target as HTMLElement;
        }}
        {...toolbarAttrs}
        className={className ? `${toolbarAttrs.className ?? ''} ${className}`.trim() : toolbarAttrs.className}
        data-header-type={headerType}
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
    <>
      {toolbar}
      {panelNode}
    </>
  );
};

EditorToolbar.displayName = 'Editor.Toolbar';
