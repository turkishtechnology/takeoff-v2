import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe, toHaveNoViolations } from 'jest-axe';
import { Tree, TreeGroup, TreeItem, TreeItemCheckbox, TreeItemContent, TreeItemIndicator } from '../index';

expect.extend(toHaveNoViolations);

const renderTree = (props: Partial<Parameters<typeof Tree>[0]> = {}) =>
  render(
    <Tree aria-label="Files" {...props}>
      <TreeItem value="docs">
        <TreeItemContent>
          <TreeItemIndicator>▸</TreeItemIndicator>
          <TreeItemCheckbox />
          Documents
        </TreeItemContent>
        <TreeGroup>
          <TreeItem value="cv">
            <TreeItemContent>
              <TreeItemCheckbox />
              CV
            </TreeItemContent>
          </TreeItem>
          <TreeItem value="letter" disabled>
            <TreeItemContent>
              <TreeItemCheckbox />
              Letter
            </TreeItemContent>
          </TreeItem>
        </TreeGroup>
      </TreeItem>
      <TreeItem value="readme">
        <TreeItemContent>Readme</TreeItemContent>
      </TreeItem>
    </Tree>,
  );

describe('Tree accessibility', () => {
  it('has no a11y violations collapsed and expanded', async () => {
    const user = userEvent.setup();
    const { container } = renderTree();
    expect(await axe(container)).toHaveNoViolations();
    await user.click(screen.getByText('Documents'));
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no a11y violations when checkable and multi-select', async () => {
    const { container } = renderTree({ checkable: true, selectionMode: 'multiple', defaultExpanded: ['docs'], defaultChecked: ['cv'] });
    expect(await axe(container)).toHaveNoViolations();
  });
});
