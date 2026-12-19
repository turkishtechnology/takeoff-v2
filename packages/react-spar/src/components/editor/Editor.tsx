import { useOptionalFieldContext } from '@turkish-technology/spar';
import { useEditor } from '@tiptap/react';
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type MutableRefObject } from 'react';

import { composeRootAttrs, useSlots } from '../../core';
import { useComponentTheme } from '../../provider';
import { useProviderDirection } from '../../provider-context';

import { EditorBase } from './base';
import { EditorContext } from './context';
import { DEFAULT_LABELS, DEFAULT_PLACEHOLDER } from './defaults';
import { EditorContent } from './EditorContent';
import { EditorCounter } from './EditorCounter';
import { EditorToolbar } from './EditorToolbar';
import { createExtensions, type LengthLimit } from './extensions';
import { normalizeEmbedHosts } from './embed';
import { prepareHtml } from './sanitize';
import type { EditorExtension, EditorProps, EditorSlot } from './types';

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

const NO_HOSTS: string[] = [];
const NO_EXTENSIONS: EditorExtension[] = [];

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
    labels,
    name,
    isImageSourceAllowed,
    embedHosts: embedHostsProp = NO_HOSTS,
    extensions: extraExtensions = NO_EXTENSIONS,
    onEditorReady,
    classNames: _classNames,
    slotProps: _slotProps,
    dir,
    children,
    ...nativeProps
  } = props;

  const readOnly = readOnlyProp ?? field?.readOnly ?? false;
  const disabled = disabledProp ?? field?.disabled ?? false;
  const invalid = invalidProp ?? field?.invalid ?? false;

  const { rootAttrs } = composeRootAttrs<EditorProps, EditorSlot>(EditorBase, { ...props, readOnly, disabled, invalid }, theme, {
    stateAttrs: () => ({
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

  const focusFullscreenButton = () => rootRef.current?.querySelector<HTMLElement>('[data-tool="fullscreen"]')?.focus();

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
  }, []);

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

  const context = {
    editor,
    slot: slotAttrsOf,
    text,
    colorNames,
    disabled,
    readOnly,
    embedHosts,
    allowImage,
    maxLength,
    isSource,
    toggleSource,
    source,
    setSource: (html: string) => {
      setSource(html);
      // Keep the document (and `onValueChange`) in step while typing, through the schema,
      // so a form submitted from source mode never loses the edit.
      if (editor) setContentUnlimited(editor, limit, clean(html), true);
    },
    isFullscreen,
    toggleFullscreen,
  };

  return (
    <div
      {...nativeProps}
      {...rootAttrs}
      ref={setRoot}
      dir={effectiveDir}
      data-fullscreen={isFullscreen ? '' : undefined}
      {...(fullscreen === 'fallback' ? { 'role': 'dialog', 'aria-modal': true, 'aria-label': text.fullscreen, 'onKeyDown': trapTab } : {})}
    >
      <EditorContext.Provider value={context}>
        {children ?? (
          <>
            <EditorToolbar />
            <EditorContent>{maxLength !== undefined ? <EditorCounter /> : null}</EditorContent>
          </>
        )}
      </EditorContext.Provider>
      {name ? <input type="hidden" name={name} value={htmlState} disabled={disabled} /> : null}
    </div>
  );
};

/**
 * Editor — a rich text editor built on Tiptap (ProseMirror). The root owns the document, the
 * form wiring and the state; `Editor.Toolbar`, `Editor.Content` and `Editor.Counter` are its parts.
 * Without children it renders the default toolbar and content (plus the counter when `maxLength`
 * is set). Label, supporting text and error message come from the surrounding `Field`.
 *
 * The placeholder decoration is cached inside Tiptap, so a new `placeholder` rebuilds the editing
 * surface (keyed) from the latest HTML held in `htmlRef`.
 *
 * @example
 * ```tsx
 * <Editor value={html} onValueChange={setHtml}>
 *   <Editor.Toolbar tools={[['bold', 'italic'], ['link']]} />
 *   <Editor.Content />
 * </Editor>
 * ```
 */
export const Editor = (props: EditorProps) => {
  const htmlRef = useRef<string>(props.value ?? props.defaultValue ?? '');
  return <EditorImpl key={`${props.placeholder ?? DEFAULT_PLACEHOLDER}|${(props.embedHosts ?? []).join(',')}|${extensionNames(props.extensions)}`} {...props} htmlRef={htmlRef} />;
};

Editor.displayName = 'Editor';
