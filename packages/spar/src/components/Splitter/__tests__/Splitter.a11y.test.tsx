import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe, toHaveNoViolations } from 'jest-axe';
import { Splitter, SplitterCollapseTrigger, SplitterHandle, SplitterPanel, SplitterSeparator } from '../index';

expect.extend(toHaveNoViolations);

const renderSplitter = () =>
  render(
    <Splitter defaultSizes={[40, 60]}>
      <SplitterPanel collapsible minSize={20}>
        Navigation
      </SplitterPanel>
      <SplitterHandle>
        <SplitterSeparator aria-label="Resize navigation" />
        <SplitterCollapseTrigger direction="start" aria-label="Collapse navigation" />
        <SplitterCollapseTrigger direction="end" aria-label="Expand navigation" />
      </SplitterHandle>
      <SplitterPanel>
        Content
        <Splitter orientation="vertical">
          <SplitterPanel>Editor</SplitterPanel>
          <SplitterHandle>
            <SplitterSeparator aria-label="Resize editor" />
          </SplitterHandle>
          <SplitterPanel>Console</SplitterPanel>
        </Splitter>
      </SplitterPanel>
    </Splitter>,
  );

describe('Splitter accessibility', () => {
  it('has no a11y violations expanded and collapsed, nested included', async () => {
    const user = userEvent.setup();
    const { container } = renderSplitter();
    expect(await axe(container)).toHaveNoViolations();
    await user.click(screen.getByRole('button', { name: 'Collapse navigation' }));
    expect(screen.getByRole('separator', { name: 'Resize navigation' })).toHaveAttribute('aria-valuenow', '0');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('reaches only the separators with Tab, and collapses with Enter', async () => {
    const user = userEvent.setup();
    renderSplitter();
    await user.tab();
    const outer = screen.getByRole('separator', { name: 'Resize navigation' });
    expect(outer).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(outer).toHaveAttribute('aria-valuenow', '0');
    await user.tab();
    expect(screen.getByRole('separator', { name: 'Resize editor' })).toHaveFocus();
  });
});
