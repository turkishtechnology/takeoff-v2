import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { axe } from 'vitest-axe';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import { Field } from '../field';

import { Editor } from './Editor';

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
    render(<Editor hideSource defaultValue="<p>a</p>" />);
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
    render(<Editor defaultValue="<p>text</p>" colors={['#C8001E']} onValueChange={onValueChange} />);
    const box = await screen.findByRole('textbox');
    await act(async () => {
      box.focus();
      document.getSelection()?.selectAllChildren(box);
    });
    await user.click(screen.getByRole('button', { name: 'Text color' }));
    await user.click(screen.getByRole('button', { name: '#C8001E' }));
    await waitFor(() => expect(onValueChange).toHaveBeenCalled());
    expect(onValueChange.mock.lastCall?.[0]).toMatch(/color: ?(#C8001E|rgb\(200, ?0, ?30\))/i);
  });

  it('inserts an emoji from the emoji panel', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Editor defaultValue="<p>hi</p>" emojis={['🎉']} onValueChange={onValueChange} />);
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
    rerender(<Editor defaultValue="" placeholder="Yeni" maxLength={3} showCounter />);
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
});
