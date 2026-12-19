import { Mark } from '@tiptap/react';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { axe } from 'vitest-axe';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import { Field } from '../field';

import { defaultEditorTools, Editor } from './index';
import type { EditorInstance } from './types';

const content = (container: HTMLElement) => container.querySelector('.tk-editor-content .ProseMirror') as HTMLElement;

// jsdom has no layout; ProseMirror asks for client rects when it scrolls the selection into view.
beforeAll(() => {
  const rects = () => Object.assign([], { item: () => null }) as unknown as DOMRectList;
  const rect = () => ({ x: 0, y: 0, top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0, toJSON: () => ({}) }) as DOMRect;
  Range.prototype.getClientRects = rects;
  Range.prototype.getBoundingClientRect = rect;
  Element.prototype.getClientRects = rects;
});

describe('Editor', () => {
  it('has no axe violations', async () => {
    const { container } = render(<Editor defaultValue="<p>a</p>" />);
    await screen.findByRole('textbox');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders initial HTML and forwards the root ref', async () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<Editor ref={ref} defaultValue="<p>Hello <strong>world</strong></p>" />);
    await waitFor(() => expect(content(container)).toBeTruthy());
    expect(content(container).innerHTML).toContain('<strong>world</strong>');
    expect(ref.current).toHaveClass('tk-editor');
  });

  it('does not steal focus on mount', async () => {
    render(<Editor defaultValue="<p>a</p>" />);
    await screen.findByRole('textbox');
    expect(document.body).toHaveFocus();
  });

  it('exposes a labelled textbox and a toolbar', async () => {
    render(<Editor defaultValue="<p>a</p>" />);
    expect(await screen.findByRole('textbox', { name: 'Rich text editor' })).toBeInTheDocument();
    expect(screen.getByRole('toolbar', { name: 'Formatting' })).toBeInTheDocument();
  });

  it('lets every string be overridden', async () => {
    render(<Editor defaultValue="<p>a</p>" labels={{ bold: 'Kalın', toolbar: 'Biçim', content: 'Metin' }} />);
    expect(await screen.findByRole('button', { name: 'Kalın' })).toBeInTheDocument();
    expect(screen.getByRole('toolbar', { name: 'Biçim' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Metin' })).toBeInTheDocument();
  });

  it('hides the toolbar and blocks editing when readOnly', async () => {
    const { container } = render(<Editor readOnly defaultValue="<p>a</p>" />);
    await waitFor(() => expect(content(container)).toBeTruthy());
    expect(screen.queryByRole('toolbar')).toBeNull();
    expect(content(container)).toHaveAttribute('contenteditable', 'false');
  });

  it('reports HTML through onValueChange when a format is applied', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Editor defaultValue="<p>text</p>" onValueChange={onValueChange} />);
    const box = await screen.findByRole('textbox');
    await act(async () => {
      box.focus();
      document.getSelection()?.selectAllChildren(box);
    });
    await user.click(screen.getByRole('button', { name: 'Heading 1' }));
    await waitFor(() => expect(onValueChange).toHaveBeenCalled());
    expect(onValueChange.mock.lastCall?.[0]).toContain('<h1');
  });

  it('applies external value changes', async () => {
    const { container, rerender } = render(<Editor value="<p>one</p>" />);
    await waitFor(() => expect(content(container)).toBeTruthy());
    rerender(<Editor value="<p>two</p>" />);
    await waitFor(() => expect(content(container).textContent).toBe('two'));
  });

  it('edits HTML in source mode and drops unsupported markup on the way back', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(<Editor defaultValue="<p>a</p>" onValueChange={onValueChange} />);
    await screen.findByRole('textbox');
    await user.click(screen.getByRole('button', { name: 'HTML source' }));
    const area = screen.getByRole('textbox', { name: 'HTML source code' });
    expect(area).toHaveValue('<p>a</p>');
    await user.clear(area);
    await user.click(area);
    await user.paste('<p>b<script>alert(1)</script></p><h2 onclick="x()">c</h2>');
    await user.click(screen.getByRole('button', { name: 'HTML source' }));
    await waitFor(() => expect(content(container)).toBeTruthy());
    const html = content(container).innerHTML;
    expect(html).toContain('<h2');
    expect(html).not.toContain('script');
    expect(html).not.toContain('onclick');
    expect(onValueChange.mock.lastCall?.[0]).not.toContain('script');
  });

  it('can hide the source button', async () => {
    render(
      <Editor defaultValue="<p>a</p>">
        <Editor.Toolbar tools={[['bold']]} />
        <Editor.Content />
      </Editor>,
    );
    await screen.findByRole('toolbar');
    expect(screen.queryByRole('button', { name: 'HTML source' })).toBeNull();
  });
  it('shows a character counter with maxLength and stops at the limit', async () => {
    const user = userEvent.setup();
    const { container } = render(<Editor defaultValue="<p>abc</p>" maxLength={5} />);
    const box = await screen.findByRole('textbox');
    expect(container.querySelector('.tk-editor-counter')).toHaveTextContent('3/5');
    await act(async () => {
      box.focus();
      document.getSelection()?.selectAllChildren(box);
      document.getSelection()?.collapseToEnd();
    });
    await user.keyboard('defgh');
    await waitFor(() => expect(content(container).textContent).toHaveLength(5));
    expect(container.querySelector('.tk-editor-counter')).toHaveTextContent('5/5');
  });

  it('reads invalid, disabled and the label from a surrounding Field', async () => {
    const { container } = render(
      <Field invalid disabled>
        <Field.Label>Notes</Field.Label>
        <Editor defaultValue="<p>a</p>" />
      </Field>,
    );
    const box = await screen.findByRole('textbox', { name: 'Notes' });
    expect(box).toHaveAttribute('aria-invalid', 'true');
    expect(box).toHaveAttribute('contenteditable', 'false');
    expect(container.querySelector('.tk-editor')).toHaveAttribute('data-invalid');
    expect(container.querySelector('.tk-editor')).toHaveAttribute('data-disabled');
    expect(screen.getByRole('button', { name: 'Bold' })).toBeDisabled();
  });

  it('applies a text colour from the colour panel', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Editor defaultValue="<p>text</p>" onValueChange={onValueChange}>
        <Editor.Toolbar colors={['#C8001E']} />
        <Editor.Content />
      </Editor>,
    );
    const box = await screen.findByRole('textbox');
    await act(async () => {
      box.focus();
      document.getSelection()?.selectAllChildren(box);
    });
    await user.click(screen.getByRole('button', { name: 'Text color' }));
    await user.click(screen.getByRole('button', { name: 'Takeoff red' }));
    await waitFor(() => expect(onValueChange).toHaveBeenCalled());
    expect(onValueChange.mock.lastCall?.[0]).toMatch(/color: ?(#C8001E|rgb\(200, ?0, ?30\))/i);
  });

  it('inserts an emoji from the emoji panel', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Editor defaultValue="<p>hi</p>" onValueChange={onValueChange}>
        <Editor.Toolbar emojis={['🎉']} />
        <Editor.Content />
      </Editor>,
    );
    await screen.findByRole('textbox');
    await user.click(screen.getByRole('button', { name: 'Emoji' }));
    await user.click(screen.getByRole('button', { name: '🎉' }));
    await waitFor(() => expect(onValueChange.mock.lastCall?.[0]).toContain('🎉'));
  });

  it('sets a font size from the size select', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Editor defaultValue="<p>text</p>" onValueChange={onValueChange} />);
    const box = await screen.findByRole('textbox');
    await act(async () => {
      box.focus();
      document.getSelection()?.selectAllChildren(box);
    });
    await user.selectOptions(screen.getByRole('combobox', { name: 'Font size' }), '20');
    await waitFor(() => expect(onValueChange).toHaveBeenCalled());
    expect(onValueChange.mock.lastCall?.[0]).toContain('font-size: 20px');
  });

  it('does not call onValueChange on mount', async () => {
    const onValueChange = vi.fn();
    render(<Editor defaultValue="<p>a</p>" onValueChange={onValueChange} />);
    await screen.findByRole('textbox');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('link panel is not a form: Enter applies without submitting an outer form', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onValueChange = vi.fn();
    const { container } = render(
      <form onSubmit={onSubmit}>
        <Editor defaultValue="<p>hello</p>" onValueChange={onValueChange} />
      </form>,
    );
    const box = await screen.findByRole('textbox');
    await act(async () => {
      box.focus();
      document.getSelection()?.selectAllChildren(box);
    });
    await user.click(screen.getByRole('button', { name: 'Link' }));
    expect(container.querySelectorAll('form')).toHaveLength(1);
    await user.type(screen.getByLabelText('URL'), 'https://example.com{Enter}');
    await waitFor(() => expect(onValueChange.mock.lastCall?.[0]).toContain('href="https://example.com"'));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(error.mock.calls.flat().join(' ')).not.toContain('validateDOMNesting');
    error.mockRestore();
  });

  it('Escape closes the URL panel', async () => {
    const user = userEvent.setup();
    render(<Editor defaultValue="<p>hello</p>" />);
    await screen.findByRole('textbox');
    await user.click(screen.getByRole('button', { name: 'Link' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByLabelText('URL')).toBeNull();
  });

  it('inserts an image from the image panel', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Editor defaultValue="<p>hello</p>" onValueChange={onValueChange} />);
    await screen.findByRole('textbox');
    await user.click(screen.getByRole('button', { name: 'Image' }));
    await user.type(screen.getByLabelText('URL'), 'https://example.com/a.png{Enter}');
    await waitFor(() => expect(onValueChange.mock.lastCall?.[0]).toContain('<img'));
  });

  it('shows over-limit external value instead of dropping it', async () => {
    const { container, rerender } = render(<Editor value="<p>abc</p>" maxLength={5} />);
    await screen.findByRole('textbox');
    rerender(<Editor value="<p>abcdefghij</p>" maxLength={5} />);
    await waitFor(() => expect(content(container).textContent).toBe('abcdefghij'));
    expect(container.querySelector('.tk-editor-counter')?.textContent).toBe('10/5');
  });

  it('applies maxLength and placeholder that change after mount', async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(<Editor defaultValue="" placeholder="Old" />);
    await screen.findByRole('textbox');
    rerender(<Editor defaultValue="" placeholder="Yeni" maxLength={3} />);
    await waitFor(() => expect(content(container).querySelector('[data-placeholder]')?.getAttribute('data-placeholder')).toBe('Yeni'));
    await act(async () => {
      content(container).focus();
    });
    await user.keyboard('abcdef');
    await waitFor(() => expect(container.querySelector('.tk-editor-counter')?.textContent).toMatch(/^[0-3]\/3$/));
  });

  it('keeps reporting changes while in source mode', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Editor defaultValue="<p>a</p>" onValueChange={onValueChange} />);
    await screen.findByRole('textbox');
    await user.click(screen.getByRole('button', { name: 'HTML source' }));
    const area = screen.getByLabelText('HTML source code');
    await user.clear(area);
    await user.type(area, '<p>b<script>x</script></p>');
    await waitFor(() => expect(onValueChange.mock.lastCall?.[0]).toContain('b'));
    expect(onValueChange.mock.lastCall?.[0]).not.toContain('script');
  });

  it('leaves source mode when it becomes read-only', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Editor defaultValue="<p>a</p>" />);
    await screen.findByRole('textbox');
    await user.click(screen.getByRole('button', { name: 'HTML source' }));
    rerender(<Editor defaultValue="<p>a</p>" readOnly />);
    await waitFor(() => expect(screen.queryByLabelText('HTML source code')).toBeNull());
  });

  it('keeps text-align left/right from incoming HTML', async () => {
    const onValueChange = vi.fn();
    const { container } = render(<Editor defaultValue='<p style="text-align: right">a</p>' onValueChange={onValueChange} />);
    await screen.findByRole('textbox');
    expect(content(container).innerHTML).toContain('text-align: right');
  });

  it('marks list icons to mirror in RTL', async () => {
    render(<Editor defaultValue="<p>a</p>" dir="rtl" />);
    await screen.findByRole('textbox');
    expect(screen.getByRole('button', { name: 'Bulleted list' }).hasAttribute('data-mirror')).toBe(true);
  });

  it('has a single tab stop in the toolbar and moves with the arrow keys', async () => {
    const user = userEvent.setup();
    render(<Editor defaultValue="<p>a</p>" />);
    await screen.findByRole('textbox');
    const toolbar = screen.getByRole('toolbar');
    const stops = () => Array.from(toolbar.querySelectorAll<HTMLElement>('button:not(:disabled), select:not(:disabled)')).filter(el => el.tabIndex === 0);
    expect(stops()).toHaveLength(1);
    stops()[0]?.focus();
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).not.toBe(stops()[0]);
    await user.keyboard('{End}');
    expect(document.activeElement?.getAttribute('aria-label')).toBe('HTML source');
    await user.keyboard('{Home}');
    expect(document.activeElement).toBe(toolbar.querySelector('select'));
    expect(stops()).toHaveLength(1);
  });

  it('Escape closes the colour and emoji panels and returns focus to their button', async () => {
    const user = userEvent.setup();
    render(<Editor defaultValue="<p>a</p>" />);
    await screen.findByRole('textbox');
    for (const name of ['Text color', 'Emoji']) {
      await user.click(screen.getByRole('button', { name }));
      screen
        .getAllByRole('group')
        .find(group => group.getAttribute('data-slot') === 'panel')
        ?.querySelector('button')
        ?.focus();
      await user.keyboard('{Escape}');
      expect(document.querySelector('[data-slot="panel"]')).toBeNull();
      expect(document.activeElement).toBe(screen.getByRole('button', { name }));
    }
  });

  it('stores an image description', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Editor defaultValue="<p>a</p>" onValueChange={onValueChange} />);
    await screen.findByRole('textbox');
    await user.click(screen.getByRole('button', { name: 'Image' }));
    await user.type(screen.getByLabelText('URL'), 'https://example.com/a.png');
    await user.type(screen.getByLabelText('Image description'), 'A plane{Enter}');
    await waitFor(() => expect(onValueChange.mock.lastCall?.[0]).toContain('alt="A plane"'));
  });

  it('refuses image sources that isImageSourceAllowed rejects (panel, value and pasted HTML)', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const allow = (src: string) => src.startsWith('https://cdn.example.com/');
    const { container } = render(
      <Editor defaultValue='<p>a</p><img src="https://evil.example/x.png"><img src="https://cdn.example.com/ok.png">' isImageSourceAllowed={allow} onValueChange={onValueChange} />,
    );
    await screen.findByRole('textbox');
    const sources = () => Array.from(content(container).querySelectorAll('img')).map(img => img.getAttribute('src'));
    expect(sources()).toEqual(['https://cdn.example.com/ok.png']);
    await user.click(screen.getByRole('button', { name: 'Image' }));
    await user.type(screen.getByLabelText('URL'), 'https://other.example/y.png{Enter}');
    expect(sources()).toEqual(['https://cdn.example.com/ok.png']);
  });

  it('forces rel=noopener noreferrer on links and keeps only target=_blank', async () => {
    const { container } = render(<Editor defaultValue='<p><a href="https://a.example" rel="opener" target="_self">a</a> <a href="https://b.example" target="_blank">b</a></p>' />);
    await screen.findByRole('textbox');
    const links = Array.from(content(container).querySelectorAll('a'));
    expect(links.map(a => a.getAttribute('rel'))).toEqual(['noopener noreferrer', 'noopener noreferrer']);
    expect(links.map(a => a.getAttribute('target'))).toEqual([null, '_blank']);
  });

  it('takes part in a form through a hidden input', async () => {
    const { container, rerender } = render(
      <form>
        <Editor name="body" value="<p>x</p>" />
      </form>,
    );
    await screen.findByRole('textbox');
    const input = container.querySelector<HTMLInputElement>('input[type="hidden"][name="body"]');
    expect(input?.value).toBe('<p>x</p>');
    rerender(
      <form>
        <Editor name="body" value="<p>y</p>" disabled />
      </form>,
    );
    await waitFor(() => expect(container.querySelector<HTMLInputElement>('input[name="body"]')?.value).toBe('<p>y</p>'));
    expect(container.querySelector<HTMLInputElement>('input[name="body"]')?.disabled).toBe(true);
  });

  it('shows table tools inside a table and removes rows, columns and the table', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(
      <Editor defaultValue="<table><tbody><tr><td><p>a</p></td><td><p>b</p></td></tr><tr><td><p>c</p></td><td><p>d</p></td></tr></tbody></table>" onValueChange={onValueChange} />,
    );
    const box = await screen.findByRole('textbox');
    await act(async () => {
      box.focus();
      const cell = content(container).querySelector('td p') as HTMLElement;
      document.getSelection()?.setBaseAndExtent(cell, 0, cell, 0);
    });
    await user.click(await screen.findByRole('button', { name: 'Add row below' }));
    await waitFor(() => expect(content(container).querySelectorAll('tr')).toHaveLength(3));
    await user.click(screen.getByRole('button', { name: 'Delete column' }));
    await waitFor(() => expect(content(container).querySelectorAll('tr:first-child td')).toHaveLength(1));
    await user.click(screen.getByRole('button', { name: 'Delete table' }));
    await waitFor(() => expect(content(container).querySelector('table')).toBeNull());
  });

  it('keeps and sets a background colour', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(<Editor defaultValue='<p><span style="background-color: #fbeeb8;">sarı</span> düz</p>' onValueChange={onValueChange} />);
    const box = await screen.findByRole('textbox');
    expect(content(container).querySelector('span[style*="background-color"]')).not.toBeNull();
    await act(async () => {
      box.focus();
      document.getSelection()?.selectAllChildren(box);
    });
    await user.click(screen.getByRole('button', { name: 'Background color' }));
    await user.click(screen.getByRole('button', { name: 'Yellow' }));
    await waitFor(() => expect(onValueChange.mock.lastCall?.[0]).toMatch(/background-color: ?(#F5D90A|rgb\(245, ?217, ?10\))/i));
  });

  it('keeps subscript and superscript', async () => {
    const { container } = render(<Editor defaultValue="<p>H<sub>2</sub>O x<sup>2</sup></p>" />);
    await screen.findByRole('textbox');
    expect(content(container).querySelector('sub')?.textContent).toBe('2');
    expect(content(container).querySelector('sup')?.textContent).toBe('2');
    expect(screen.getByRole('button', { name: 'Subscript' })).toBeTruthy();
  });

  it('reads TinyMCE paragraph indent and steps it with the indent buttons', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(<Editor defaultValue='<p style="padding-left: 40px;">girinti</p>' onValueChange={onValueChange} />);
    const box = await screen.findByRole('textbox');
    expect(content(container).querySelector('p')?.getAttribute('style')).toContain('padding-inline-start: 40px');
    await act(async () => {
      box.focus();
      document.getSelection()?.selectAllChildren(box);
    });
    await user.click(screen.getByRole('button', { name: 'Increase indent' }));
    await waitFor(() => expect(onValueChange.mock.lastCall?.[0]).toContain('padding-inline-start: 80px'));
    await user.click(screen.getByRole('button', { name: 'Decrease indent' }));
    await user.click(screen.getByRole('button', { name: 'Decrease indent' }));
    await waitFor(() => expect(onValueChange.mock.lastCall?.[0]).not.toContain('padding-inline-start'));
  });

  it('keeps table cell width and colour and colours a cell from the table tools', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(
      <Editor
        defaultValue='<table><tbody><tr><td style="width: 50%; background-color: #ecf0f1;"><p>a</p></td><td><p>b</p></td></tr></tbody></table>'
        onValueChange={onValueChange}
      />,
    );
    const box = await screen.findByRole('textbox');
    const cell = content(container).querySelector('td') as HTMLElement;
    expect(cell.getAttribute('style')).toContain('width: 50%');
    expect(cell.getAttribute('style')).toContain('background-color');
    await act(async () => {
      box.focus();
      const p = content(container).querySelectorAll('td p')[1] as HTMLElement;
      document.getSelection()?.setBaseAndExtent(p, 0, p, 0);
    });
    await user.click(await screen.findByRole('button', { name: 'Cell color' }));
    await user.click(screen.getByRole('button', { name: 'Light green' }));
    await waitFor(() => expect(onValueChange.mock.lastCall?.[0]).toMatch(/background-color: ?(#D1FAE5|rgb\(209, ?250, ?229\))/i));
  });

  it('drops iframes and offers no embed button unless embedHosts is set', async () => {
    const { container } = render(<Editor defaultValue='<p>a</p><iframe src="https://www.youtube.com/embed/abc"></iframe>' />);
    await screen.findByRole('textbox');
    expect(content(container).querySelector('iframe')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Embed video' })).toBeNull();
  });

  it('embeds only https iframes from the allowed hosts, in a sandbox', async () => {
    const { container } = render(
      <Editor
        embedHosts={['youtube.com']}
        defaultValue='<p>a</p><iframe src="https://www.youtube.com/embed/ok" width="560" height="314"></iframe><iframe src="https://evil.example/x"></iframe><iframe src="http://youtube.com/embed/plain"></iframe>'
      />,
    );
    await screen.findByRole('textbox');
    const frames = Array.from(content(container).querySelectorAll('iframe'));
    expect(frames.map(frame => frame.getAttribute('src'))).toEqual(['https://www.youtube.com/embed/ok']);
    expect(frames[0]?.getAttribute('sandbox')).toContain('allow-scripts');
    expect(frames[0]?.getAttribute('title')).toBeNull();
  });

  it('turns a YouTube page link into a player and refuses other hosts', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Editor embedHosts={['youtube.com']} defaultValue="<p>a</p>" onValueChange={onValueChange} />);
    await screen.findByRole('textbox');
    await user.click(screen.getByRole('button', { name: 'Embed video' }));
    await user.type(screen.getByLabelText('Video or page address'), 'https://other.example/v{Enter}');
    expect(screen.getByRole('alert').textContent).toBe('This address is not allowed.');
    await user.clear(screen.getByLabelText('Video or page address'));
    await user.type(screen.getByLabelText('Video or page address'), 'https://www.youtube.com/watch?v=abc123{Enter}');
    await waitFor(() => expect(onValueChange.mock.lastCall?.[0]).toContain('src="https://www.youtube.com/embed/abc123"'));
  });

  it('full screen is opt-in, toggles and Escape leaves it', async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(<Editor defaultValue="<p>a</p>" />);
    await screen.findByRole('textbox');
    expect(screen.queryByRole('button', { name: 'Full screen' })).toBeNull();
    rerender(
      <Editor defaultValue="<p>a</p>">
        <Editor.Toolbar tools={[...defaultEditorTools, ['fullscreen']]} />
        <Editor.Content />
      </Editor>,
    );
    const root = container.querySelector('.tk-editor') as HTMLElement;
    await user.click(await screen.findByRole('button', { name: 'Full screen' }));
    expect(root.hasAttribute('data-fullscreen')).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');
    await user.keyboard('{Escape}');
    expect(root.hasAttribute('data-fullscreen')).toBe(false);
    expect(document.body.style.overflow).not.toBe('hidden');
  });

  it('does not let the fallback text of a refused iframe turn into content', async () => {
    const { container } = render(<Editor defaultValue="<p>a</p><iframe src='https://evil.example/x'>fallback text</iframe><p>b</p>" embedHosts={['youtube.com']} />);
    await screen.findByRole('textbox');
    expect(content(container).textContent).toBe('ab');
  });

  it('ignores unusable embedHosts entries with a development warning', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(<Editor embedHosts={['com', 'https://youtube.com', '*.youtube.com', 'co.uk']} defaultValue="<p>a</p>" />);
    await screen.findByRole('textbox');
    expect(warn).toHaveBeenCalledTimes(4);
    expect(screen.queryByRole('button', { name: 'Embed video' })).toBeNull();
    warn.mockRestore();
  });

  it('does not rebuild the editor when embedHosts is a new array with the same hosts', async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(<Editor embedHosts={['youtube.com']} defaultValue="<p>a</p>" />);
    await screen.findByRole('toolbar');
    const box = content(container);
    await user.click(screen.getByRole('button', { name: 'Embed video' }));
    rerender(<Editor embedHosts={['youtube.com']} defaultValue="<p>a</p>" />);
    expect(content(container)).toBe(box);
    expect(screen.getByLabelText('Video or page address')).toBeTruthy();
  });

  it('only turns real video ids into player links, and keeps the start time', async () => {
    const { toEmbedUrl } = await import('./embed');
    expect(toEmbedUrl('https://www.youtube.com/watch?v=abc123&t=1m30s')).toBe('https://www.youtube.com/embed/abc123?start=90');
    expect(toEmbedUrl('https://youtu.be/abc123?t=45')).toBe('https://www.youtube.com/embed/abc123?start=45');
    expect(toEmbedUrl('https://www.youtube.com/watch?v=../../redirect?q=x')).toBe('https://www.youtube.com/watch?v=../../redirect?q=x');
    expect(toEmbedUrl('https://vimeo.com/12345')).toBe('https://player.vimeo.com/video/12345');
  });

  it('clamps iframe size', async () => {
    const { container } = render(<Editor embedHosts={['youtube.com']} defaultValue='<iframe src="https://www.youtube.com/embed/ok" width="9999" height="9999"></iframe>' />);
    await screen.findByRole('textbox');
    const frame = content(container).querySelector('iframe');
    expect(frame?.getAttribute('width')).toBe('1920');
    expect(frame?.getAttribute('height')).toBe('1080');
  });

  it('subscript and superscript exclude each other', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(<Editor defaultValue="<p>x</p>" onValueChange={onValueChange} />);
    const box = await screen.findByRole('textbox');
    await act(async () => {
      box.focus();
      document.getSelection()?.selectAllChildren(box);
    });
    await user.click(screen.getByRole('button', { name: 'Subscript' }));
    await user.click(screen.getByRole('button', { name: 'Superscript' }));
    await waitFor(() => expect(content(container).querySelector('sup')).not.toBeNull());
    expect(content(container).querySelector('sub')).toBeNull();
  });

  it('disables Decrease indent at level 0', async () => {
    render(<Editor defaultValue="<p>x</p>" />);
    await screen.findByRole('textbox');
    expect((screen.getByRole('button', { name: 'Decrease indent' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('offers light fills, not the text palette, for background and cell colour', async () => {
    const user = userEvent.setup();
    render(<Editor defaultValue="<p>x</p>" />);
    await screen.findByRole('textbox');
    await user.click(screen.getByRole('button', { name: 'Background color' }));
    expect(screen.queryByRole('button', { name: 'Black' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Light blue' })).toBeTruthy();
  });

  it('keeps legacy indents (margin-left, em, in), on list items and blockquotes, up to level 20', async () => {
    const { container } = render(
      <Editor
        defaultValue={
          '<p style="margin-left: 80px">a</p><p style="padding-left: 2.5em">b</p><p style="margin-left: 1in">c</p><blockquote style="padding-left: 40px"><p>q</p></blockquote><ul><li style="margin-left: 40px">i</li></ul><p style="padding-left: 1000px">d</p>'
        }
      />,
    );
    await screen.findByRole('textbox');
    const style = (selector: string) => content(container).querySelector(selector)?.getAttribute('style') ?? '';
    const paragraphs = Array.from(content(container).querySelectorAll('p')).map(p => p.getAttribute('style'));
    expect(paragraphs[0]).toContain('80px');
    expect(paragraphs[1]).toContain('40px');
    expect(paragraphs[2]).toContain('80px');
    expect(style('blockquote')).toContain('40px');
    expect(style('li')).toContain('40px');
    expect(paragraphs[paragraphs.length - 1]).toContain('800px');
  });

  it('turns mark, bgcolor, width attributes, row background and table width into kept styles', async () => {
    const { container } = render(
      <Editor
        defaultValue={
          '<p><mark>m</mark></p><table width="600"><tbody><tr style="background-color: #ecf0f1"><td width="120">a</td><td bgcolor="#dbeafe">b</td></tr></tbody></table>'
        }
      />,
    );
    await screen.findByRole('textbox');
    expect(content(container).querySelector('span[style*="background-color"]')?.textContent).toBe('m');
    // The editing view draws its own table width; the stored HTML (shown in source mode) is the truth.
    await userEvent.setup().click(screen.getByRole('button', { name: 'HTML source' }));
    const html = (screen.getByLabelText('HTML source code') as HTMLTextAreaElement).value;
    expect(html).toContain('<table style="width: 600px;">');
    expect(html).toMatch(/<td style="[^"]*width: 120px/);
    expect(html).toMatch(/<td style="[^"]*background-color: ?(#ecf0f1|rgb\(236, ?240, ?241\))/i);
    expect(html).toMatch(/background-color: ?(#dbeafe|rgb\(219, ?234, ?254\))/i);
  });

  it('the fallback full screen is a modal dialog that traps Tab', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Editor defaultValue="<p>a</p>">
        <Editor.Toolbar tools={[...defaultEditorTools, ['fullscreen']]} />
        <Editor.Content />
      </Editor>,
    );
    await screen.findByRole('toolbar');
    await user.click(screen.getByRole('button', { name: 'Full screen' }));
    const dialog = screen.getByRole('dialog', { name: 'Full screen' });
    expect(dialog).toBe(container.querySelector('.tk-editor'));
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    const focusable = Array.from(
      dialog.querySelectorAll<HTMLElement>('button:not(:disabled), select:not(:disabled), input:not(:disabled), textarea:not(:disabled), [contenteditable="true"]'),
    ).filter(el => el.tabIndex >= 0);
    focusable[focusable.length - 1]?.focus();
    await user.tab();
    expect(document.activeElement).toBe(focusable[0]);
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(focusable[focusable.length - 1]);
  });

  describe('toolbar', () => {
    const tools = (container: HTMLElement) =>
      Array.from(container.querySelectorAll('.tk-editor-group')).map(group => Array.from(group.querySelectorAll('button')).map(button => button.getAttribute('aria-label')));

    it('shows only the listed tools, grouped and ordered as given', async () => {
      const { container } = render(
        <Editor defaultValue="<p>a</p>">
          <Editor.Toolbar
            tools={[
              ['italic', 'bold'],
              ['link', 'undo'],
            ]}
          />
          <Editor.Content />
        </Editor>,
      );
      await screen.findByRole('toolbar');
      expect(tools(container)).toEqual([
        ['Italic', 'Bold'],
        ['Link', 'Undo'],
      ]);
      expect(container.querySelector('.tk-editor-typography')).toBeNull();
      expect(screen.queryByRole('button', { name: 'HTML source' })).toBeNull();
    });

    it('puts the font selects first wherever they are listed', async () => {
      const { container } = render(
        <Editor defaultValue="<p>a</p>">
          <Editor.Toolbar tools={[['bold'], ['fontSize']]} />
          <Editor.Content />
        </Editor>,
      );
      await screen.findByRole('toolbar');
      const toolbar = screen.getByRole('toolbar');
      expect(toolbar.firstElementChild).toBe(container.querySelector('.tk-editor-typography'));
      expect(screen.getByRole('combobox', { name: 'Font size' })).toBeInTheDocument();
      expect(screen.queryByRole('combobox', { name: 'Font family' })).toBeNull();
    });

    it('renders no toolbar when the part is left out, and keeps the editor editable', async () => {
      const { container } = render(
        <Editor defaultValue="<p>a</p>">
          <Editor.Content />
        </Editor>,
      );
      await screen.findByRole('textbox');
      expect(screen.queryByRole('toolbar')).toBeNull();
      expect(content(container)).toHaveAttribute('contenteditable', 'true');
    });

    it('shows full screen when listed, and leaves embed out without hosts', async () => {
      render(
        <Editor defaultValue="<p>a</p>">
          <Editor.Toolbar tools={[['fullscreen', 'embed']]} />
          <Editor.Content />
        </Editor>,
      );
      await screen.findByRole('toolbar');
      expect(screen.getByRole('button', { name: 'Full screen' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Embed video' })).toBeNull();
      expect(screen.queryByRole('button', { name: 'HTML source' })).toBeNull();
    });

    it('only hides the button of a tool that is left out: its command and markup still work', async () => {
      let instance: EditorInstance | undefined;
      const onValueChange = vi.fn();
      const { container } = render(
        <Editor defaultValue="<p><strong>kept</strong> abc</p>" onValueChange={onValueChange} onEditorReady={editor => (instance = editor)}>
          <Editor.Toolbar tools={[['italic']]} />
          <Editor.Content />
        </Editor>,
      );
      await screen.findByRole('toolbar');
      expect(content(container).querySelector('strong')?.textContent).toBe('kept');
      act(() => {
        instance?.chain().selectAll().setBold().run();
      });
      expect(onValueChange).toHaveBeenLastCalledWith('<p><strong>kept abc</strong></p>');
    });

    it('runs a custom button with the editor and reflects its pressed and disabled state', async () => {
      const onSelect = vi.fn((editor: EditorInstance) => editor.chain().focus().toggleBlockquote().run());
      const { container } = render(
        <Editor defaultValue="<p>a</p>">
          <Editor.Toolbar
            tools={[
              ['bold'],
              [
                { id: 'quote', label: 'Quote', icon: <span>q</span>, onSelect, isActive: editor => editor.isActive('blockquote') },
                { id: 'never', label: 'Never', icon: <span>n</span>, onSelect: () => {}, isDisabled: () => true },
              ],
            ]}
          />
          <Editor.Content />
        </Editor>,
      );
      await screen.findByRole('toolbar');
      const quote = screen.getByRole('button', { name: 'Quote' });
      expect(quote).toHaveAttribute('data-tool', 'quote');
      expect(quote).toHaveAttribute('aria-pressed', 'false');
      expect(screen.getByRole('button', { name: 'Never' })).toBeDisabled();
      await userEvent.setup().click(quote);
      expect(onSelect).toHaveBeenCalledTimes(1);
      await waitFor(() => expect(quote).toHaveAttribute('aria-pressed', 'true'));
      expect(content(container).querySelector('blockquote')).toBeTruthy();
    });

    it('has no axe violations with a custom toolbar', async () => {
      const { container } = render(
        <Editor defaultValue="<p>a</p>">
          <Editor.Toolbar tools={[['bold'], [{ id: 'x', label: 'Extra', icon: <span aria-hidden="true">x</span>, onSelect: () => {} }]]} />
          <Editor.Content />
        </Editor>,
      );
      await screen.findByRole('toolbar');
      expect(await axe(container)).toHaveNoViolations();
    });
  });

  describe('extensions and the editor instance', () => {
    const Spoiler = Mark.create({
      name: 'spoiler',
      parseHTML: () => [{ tag: 'span[data-spoiler]' }],
      renderHTML: () => ['span', { 'data-spoiler': '' }, 0],
    });
    const html = '<p>a <span data-spoiler="">secret</span></p>';

    it('drops markup the schema does not know, and keeps it once an extension adds it', async () => {
      const without = render(<Editor defaultValue={html} />);
      await screen.findByRole('textbox');
      expect(content(without.container).querySelector('[data-spoiler]')).toBeNull();
      without.unmount();

      const withExtension = render(<Editor defaultValue={html} extensions={[Spoiler]} />);
      await screen.findByRole('textbox');
      expect(content(withExtension.container).querySelector('[data-spoiler]')?.textContent).toBe('secret');
    });

    it('does not rebuild the editor for a new array with the same extensions', async () => {
      const onEditorReady = vi.fn();
      const { rerender } = render(<Editor defaultValue={html} extensions={[Spoiler]} onEditorReady={onEditorReady} />);
      await screen.findByRole('textbox');
      rerender(<Editor defaultValue={html} extensions={[Spoiler]} onEditorReady={onEditorReady} />);
      expect(onEditorReady).toHaveBeenCalledTimes(1);
    });

    it('hands over the editor instance, and again after a rebuild', async () => {
      const onEditorReady = vi.fn();
      const { container, rerender } = render(<Editor defaultValue="<p>a</p>" onEditorReady={onEditorReady} />);
      await screen.findByRole('textbox');
      const editor = onEditorReady.mock.calls[0]?.[0] as EditorInstance;
      act(() => {
        editor.commands.setContent('<p>from outside</p>');
      });
      expect(content(container).textContent).toBe('from outside');
      rerender(<Editor defaultValue="<p>a</p>" onEditorReady={onEditorReady} extensions={[Spoiler]} />);
      await waitFor(() => expect(onEditorReady).toHaveBeenCalledTimes(2));
      expect(onEditorReady.mock.calls[1]?.[0]).not.toBe(editor);
    });
  });

  describe('compound parts', () => {
    it('renders the parts in the given order, with the toolbar after the content', async () => {
      const { container } = render(
        <Editor defaultValue="<p>a</p>" maxLength={10}>
          <Editor.Content>
            <Editor.Counter />
          </Editor.Content>
          <Editor.Toolbar headerType="dark" className="mine" />
        </Editor>,
      );
      const toolbar = await screen.findByRole('toolbar');
      const body = container.querySelector('.tk-editor-body') as HTMLElement;
      expect(body.compareDocumentPosition(toolbar) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(toolbar).toHaveAttribute('data-header-type', 'dark');
      expect(toolbar).toHaveClass('tk-editor-toolbar', 'mine');
      expect(body.querySelector('.tk-editor-counter')?.textContent).toBe('1/10');
    });

    it('shows the counter only where Editor.Counter is rendered', async () => {
      const { container } = render(
        <Editor defaultValue="<p>abc</p>" maxLength={10}>
          <Editor.Content />
        </Editor>,
      );
      await screen.findByRole('textbox');
      expect(container.querySelector('.tk-editor-counter')).toBeNull();
    });

    it('counts without a limit', async () => {
      const { container } = render(
        <Editor defaultValue="<p>abc</p>">
          <Editor.Content />
          <Editor.Counter />
        </Editor>,
      );
      await screen.findByRole('textbox');
      await waitFor(() => expect(container.querySelector('.tk-editor-counter')?.textContent).toBe('3'));
    });

    it('a part outside Editor throws a clear error', () => {
      const error = vi.spyOn(console, 'error').mockImplementation(() => {});
      expect(() => render(<Editor.Toolbar />)).toThrow('<Editor.Toolbar> must be rendered inside <Editor>.');
      error.mockRestore();
    });
  });
});
