import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { describe, expect, it, vi } from 'vitest';

import { TakeoffSparProvider } from '../../provider';

import { defaultEditorTools, Editor } from './index';

const body = () => document.querySelector('.tk-editor-content .ProseMirror') as HTMLElement;

describe('Editor (real browser)', () => {
  it('applies a link with Enter without submitting the surrounding form', async () => {
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    const onValueChange = vi.fn();
    await render(
      <TakeoffSparProvider>
        <form onSubmit={onSubmit}>
          <Editor defaultValue="<p>hello</p>" onValueChange={onValueChange} />
        </form>
      </TakeoffSparProvider>,
    );
    await expect.element(page.getByRole('textbox')).toBeVisible();
    const editable = body();
    editable.focus();
    await userEvent.keyboard('{Control>}a{/Control}');
    await page.getByRole('button', { name: 'Link' }).click();
    await userEvent.keyboard('https://example.com{Enter}');
    await expect.poll(() => onValueChange.mock.lastCall?.[0] ?? '').toContain('href="https://example.com"');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('is one tab stop; arrows, Home and End move inside the toolbar', async () => {
    await render(
      <TakeoffSparProvider>
        <button type="button">before</button>
        <Editor defaultValue="<p>hello</p>" />
        <button type="button">after</button>
      </TakeoffSparProvider>,
    );
    await expect.element(page.getByRole('toolbar')).toBeVisible();
    await page.getByRole('button', { name: 'before' }).click();
    await userEvent.tab();
    const toolbar = page.getByRole('toolbar').element();
    expect(toolbar.contains(document.activeElement)).toBe(true);
    await userEvent.keyboard('{End}');
    expect(document.activeElement?.getAttribute('aria-label')).toBe('HTML source');
    await userEvent.keyboard('{Home}');
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Font family');
    await userEvent.tab();
    expect(toolbar.contains(document.activeElement)).toBe(false);
  });

  it('flips the arrow keys in RTL', async () => {
    await render(
      <TakeoffSparProvider>
        <Editor dir="rtl" defaultValue="<p>hello</p>" />
      </TakeoffSparProvider>,
    );
    await expect.element(page.getByRole('toolbar')).toBeVisible();
    (page.getByRole('toolbar').element().querySelector('select') as HTMLElement).focus();
    await userEvent.keyboard('{ArrowLeft}');
    // In RTL the next control is on the left, so ArrowLeft advances to the font size select.
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Font size');
  });

  it('closes a panel with Escape and puts focus back on its button', async () => {
    await render(
      <TakeoffSparProvider>
        <Editor defaultValue="<p>hello</p>" />
      </TakeoffSparProvider>,
    );
    await page.getByRole('button', { name: 'Emoji' }).click();
    await userEvent.keyboard('{Tab}');
    await userEvent.keyboard('{Escape}');
    expect(document.querySelector('[data-slot="panel"]')).toBeNull();
    expect(document.activeElement).toBe(page.getByRole('button', { name: 'Emoji' }).element());
  });

  it('trims pasted text to maxLength and keeps over-limit external content', async () => {
    const { rerender } = await render(
      <TakeoffSparProvider>
        <Editor value="" maxLength={5} />
      </TakeoffSparProvider>,
    );
    await expect.element(page.getByRole('textbox')).toBeVisible();
    body().focus();
    await userEvent.keyboard('abcdefgh');
    await expect.poll(() => body().textContent).toBe('abcde');
    await rerender(
      <TakeoffSparProvider>
        <Editor value="<p>abcdefghij</p>" maxLength={5} />
      </TakeoffSparProvider>,
    );
    await expect.poll(() => body().textContent).toBe('abcdefghij');
    expect(document.querySelector('.tk-editor-counter')?.textContent).toBe('10/5');
  });

  it('native full screen fills the viewport even inside a transformed ancestor, and the button leaves it', async () => {
    await render(
      <TakeoffSparProvider>
        <div style={{ width: 400, padding: 20, transform: 'translate(40px, -72px)' }}>
          <Editor defaultValue="<p>hello</p>">
            <Editor.Toolbar tools={[...defaultEditorTools, ['fullscreen']]} />
            <Editor.Content />
          </Editor>
        </div>
      </TakeoffSparProvider>,
    );
    const root = document.querySelector('.tk-editor') as HTMLElement;
    await page.getByRole('button', { name: 'Full screen' }).click();
    await expect.poll(() => document.fullscreenElement === root).toBe(true);
    expect(root.hasAttribute('data-fullscreen')).toBe(true);
    const rect = root.getBoundingClientRect();
    expect(Math.round(rect.width)).toBe(window.innerWidth);
    expect(Math.round(rect.height)).toBe(window.innerHeight);
    expect(Math.round(rect.left)).toBe(0);
    expect(Math.round(rect.top)).toBe(0);
    await page.getByRole('button', { name: 'Full screen' }).click();
    await expect.poll(() => document.fullscreenElement === null).toBe(true);
    await expect.poll(() => root.hasAttribute('data-fullscreen')).toBe(false);
  });

  it('renders an allowed embed as a sandboxed iframe and keeps indent and cell colour', async () => {
    await render(
      <TakeoffSparProvider>
        <Editor
          embedHosts={['youtube.com']}
          defaultValue='<p style="padding-left: 40px;">in</p><table><tbody><tr><td style="background-color: #ecf0f1;"><p>c</p></td></tr></tbody></table><iframe src="https://www.youtube.com/embed/abc" width="560" height="315"></iframe>'
        />
      </TakeoffSparProvider>,
    );
    await expect.element(page.getByRole('textbox')).toBeVisible();
    expect(body().querySelector('iframe')?.getAttribute('sandbox')).toContain('allow-same-origin');
    expect(getComputedStyle(body().querySelector('p') as HTMLElement).paddingInlineStart).toBe('40px');
    expect(getComputedStyle(body().querySelector('td') as HTMLElement).backgroundColor).toBe('rgb(236, 240, 241)');
  });
});
