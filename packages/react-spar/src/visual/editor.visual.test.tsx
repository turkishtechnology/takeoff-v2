import { describe, it } from 'vitest';

import { defaultEditorTools, Editor, type EditorHeaderType } from '../components/editor';
import { Field } from '../components/field';

import { MODES, expectStoryScreenshot } from './harness';

const HTML =
  '<h2>Release notes</h2><p>Write <strong>rich</strong> text with <em>italic</em> and a <a href="https://example.com">link</a>.</p><ul><li>First</li><li>Second</li></ul>';

const field = (
  { fieldInvalid, headerType, fullscreen, ...props }: Parameters<typeof Editor>[0] & { fieldInvalid?: boolean; headerType?: EditorHeaderType; fullscreen?: boolean },
  width: number,
) => (
  <div style={{ width }}>
    <Field invalid={fieldInvalid}>
      <Field.Label>Text editor</Field.Label>
      <Editor defaultValue={HTML} maxLength={140} {...props}>
        <Editor.Toolbar headerType={headerType} tools={fullscreen ? [...defaultEditorTools, ['fullscreen']] : undefined} />
        <Editor.Content>{props.maxLength === undefined && 'maxLength' in props ? null : <Editor.Counter />}</Editor.Content>
      </Editor>
      <Field.Description>Supporting text</Field.Description>
      <Field.ErrorMessage>Something is wrong</Field.ErrorMessage>
    </Field>
  </div>
);

// The three Figma widths (wide / base / tight) in every mode, then the states and header types once.
describe('Editor visual', () => {
  for (const mode of MODES) {
    for (const [size, width] of [
      ['wide', 960],
      ['base', 600],
      ['tight', 343],
    ] as const) {
      it(`${size} (${mode.id})`, async () => {
        await expectStoryScreenshot(`editor-${size}`, mode, field({}, width));
      });
    }
  }

  const light = MODES[0]!;
  it('placeholder and invalid', async () => {
    await expectStoryScreenshot(
      'editor-placeholder-invalid',
      light,
      <div style={{ display: 'grid', gap: 24 }}>
        {field({ placeholder: 'Start writing…', defaultValue: '' }, 600)}
        {field({ fieldInvalid: true }, 600)}
      </div>,
    );
  });

  it('disabled and read-only', async () => {
    await expectStoryScreenshot(
      'editor-disabled-readonly',
      light,
      <div style={{ display: 'grid', gap: 24 }}>
        {field({ disabled: true }, 600)}
        {field({ readOnly: true }, 600)}
      </div>,
    );
  });

  it('header types', async () => {
    await expectStoryScreenshot(
      'editor-header-types',
      light,
      <div style={{ display: 'grid', gap: 24 }}>
        {field({ headerType: 'light' }, 600)}
        {field({ headerType: 'dark' }, 600)}
        {field({ headerType: 'primary' }, 600)}
      </div>,
    );
  });

  it('rich content', async () => {
    await expectStoryScreenshot(
      'editor-rich-content',
      light,
      field(
        {
          fullscreen: true,
          maxLength: undefined,
          defaultValue:
            '<p>H<sub>2</sub>O and x<sup>2</sup>, <span style="background-color: #F5D90A">highlighted</span> and <span style="color: #C8001E">red</span>.</p><p style="padding-left: 40px">Indented paragraph</p><table><tbody><tr><th><p>Name</p></th><th><p>Qty</p></th></tr><tr><td style="background-color: #ecf0f1"><p>Seat</p></td><td><p>2</p></td></tr></tbody></table>',
        },
        600,
      ),
    );
  });
});
