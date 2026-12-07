import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState, type ReactNode } from 'react';
import { Tree, TreeGroup, TreeItem, TreeItemCheckbox, TreeItemContent, TreeItemIndicator, useTreeContext, useTreeItemContext, type TreeProps } from '../index';

const Item = ({ value, label, disabled, hasChildren, children }: { value: string; label: string; disabled?: boolean; hasChildren?: boolean; children?: ReactNode }) => (
  <TreeItem value={value} disabled={disabled} hasChildren={hasChildren}>
    <TreeItemContent data-testid={`row-${value}`}>
      <TreeItemIndicator data-testid={`indicator-${value}`}>▸</TreeItemIndicator>
      <TreeItemCheckbox data-testid={`checkbox-${value}`} />
      {label}
    </TreeItemContent>
    {children && <TreeGroup data-testid={`group-${value}`}>{children}</TreeGroup>}
  </TreeItem>
);

const FileTree = (props: Partial<TreeProps>) => (
  <Tree aria-label="Files" {...props}>
    <Item value="docs" label="Documents">
      <Item value="cv" label="CV" />
      <Item value="letter" label="Letter" />
      <Item value="archive" label="Archive">
        <Item value="old" label="Old" />
      </Item>
    </Item>
    <Item value="images" label="Images">
      <Item value="cat" label="Cat" />
    </Item>
    <Item value="readme" label="Readme" />
  </Tree>
);

const item = (name: string) => screen.getByRole('treeitem', { name: new RegExp(`^${name}`) });

describe('Tree', () => {
  describe('rendering and ARIA', () => {
    it('renders a tree with levels, branches and leaves', () => {
      render(<FileTree />);
      expect(screen.getByRole('tree', { name: 'Files' }).tagName).toBe('UL');
      expect(item('Documents')).toHaveAttribute('aria-level', '1');
      expect(item('Documents')).toHaveAttribute('aria-expanded', 'false');
      expect(item('Documents')).toHaveAttribute('data-state', 'closed');
      expect(item('Readme')).not.toHaveAttribute('aria-expanded');
      expect(screen.getByTestId('group-docs')).toHaveAttribute('role', 'group');
      expect(screen.getByTestId('group-docs')).not.toBeVisible();
      expect(screen.queryByTestId('indicator-readme')).not.toBeInTheDocument();
      expect(screen.getByTestId('indicator-docs')).toHaveAttribute('aria-hidden', 'true');
    });

    it('marks nested items with their level and aria-selected per selection mode', () => {
      const { rerender } = render(<FileTree defaultExpanded={['docs']} />);
      expect(item('CV')).toHaveAttribute('aria-level', '2');
      expect(item('CV')).toHaveAttribute('aria-selected', 'false');
      rerender(<FileTree defaultExpanded={['docs']} selectionMode="none" />);
      expect(item('CV')).not.toHaveAttribute('aria-selected');
    });

    it('supports the compound aliases and the as prop', () => {
      render(
        <Tree.Root as="div" aria-label="Tree" data-testid="root">
          <Tree.Item as="div" value="a">
            <Tree.ItemContent as="span">A</Tree.ItemContent>
            <Tree.Group as="div" data-testid="group">
              <Tree.Item as="div" value="b">
                <Tree.ItemContent>B</Tree.ItemContent>
                <Tree.ItemIndicator />
                <Tree.ItemCheckbox />
              </Tree.Item>
            </Tree.Group>
          </Tree.Item>
        </Tree.Root>,
      );
      expect(screen.getByTestId('root').tagName).toBe('DIV');
      expect(screen.getByTestId('group').tagName).toBe('DIV');
      expect(Tree.Root).toBe(Tree);
    });

    it('throws outside of a Tree or a TreeItem', () => {
      const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
      expect(() => render(<TreeItem value="a" />)).toThrow('Tree components must be used within a Tree');
      expect(() =>
        render(
          <Tree aria-label="t">
            <TreeItemContent />
          </Tree>,
        ),
      ).toThrow('Tree item parts must be used within a TreeItem');
      spy.mockRestore();
    });

    it('exposes the contexts through hooks', () => {
      const Probe = () => {
        const tree = useTreeContext();
        const current = useTreeItemContext();
        return <span data-testid="probe">{`${tree.selectionMode}:${current.value}:${current.level}`}</span>;
      };
      render(
        <Tree aria-label="t">
          <TreeItem value="a">
            <Probe />
          </TreeItem>
        </Tree>,
      );
      expect(screen.getByTestId('probe')).toHaveTextContent('single:a:1');
    });
  });

  describe('expansion', () => {
    it('toggles a branch when its row is pressed (uncontrolled)', async () => {
      const user = userEvent.setup();
      const onExpandedChange = jest.fn();
      render(<FileTree onExpandedChange={onExpandedChange} />);
      await user.click(screen.getByTestId('row-docs'));
      expect(onExpandedChange).toHaveBeenLastCalledWith(['docs']);
      expect(item('Documents')).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByTestId('group-docs')).toBeVisible();
      expect(screen.getByTestId('indicator-docs')).toHaveAttribute('data-state', 'open');
      await user.click(screen.getByTestId('row-docs'));
      expect(onExpandedChange).toHaveBeenLastCalledWith([]);
    });

    it('does not toggle a leaf', async () => {
      const user = userEvent.setup();
      const onExpandedChange = jest.fn();
      render(<FileTree onExpandedChange={onExpandedChange} />);
      await user.click(screen.getByTestId('row-readme'));
      expect(onExpandedChange).not.toHaveBeenCalled();
    });

    it('follows the controlled expanded prop', async () => {
      const user = userEvent.setup();
      const onExpandedChange = jest.fn();
      const { rerender } = render(<FileTree expanded={[]} onExpandedChange={onExpandedChange} />);
      await user.click(screen.getByTestId('row-docs'));
      expect(onExpandedChange).toHaveBeenCalledWith(['docs']);
      expect(item('Documents')).toHaveAttribute('aria-expanded', 'false');
      rerender(<FileTree expanded={['docs']} onExpandedChange={onExpandedChange} />);
      expect(item('Documents')).toHaveAttribute('aria-expanded', 'true');
    });

    it('with toggleTrigger="icon" only the indicator toggles', async () => {
      const user = userEvent.setup();
      const onValueChange = jest.fn();
      render(<FileTree toggleTrigger="icon" onValueChange={onValueChange} />);
      await user.click(screen.getByTestId('row-docs'));
      expect(item('Documents')).toHaveAttribute('aria-expanded', 'false');
      expect(onValueChange).toHaveBeenCalledWith(['docs']);
      onValueChange.mockClear();
      await user.click(screen.getByTestId('indicator-docs'));
      expect(item('Documents')).toHaveAttribute('aria-expanded', 'true');
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it('lets a consumer onClick cancel the press', async () => {
      const user = userEvent.setup();
      render(
        <Tree aria-label="t">
          <TreeItem value="a">
            <TreeItemContent data-testid="row" onClick={event => event.preventDefault()}>
              <TreeItemIndicator data-testid="indicator" onClick={event => event.preventDefault()} />A
            </TreeItemContent>
            <TreeGroup>
              <TreeItem value="b">
                <TreeItemContent>B</TreeItemContent>
              </TreeItem>
            </TreeGroup>
          </TreeItem>
        </Tree>,
      );
      await user.click(screen.getByTestId('row'));
      await user.click(screen.getByTestId('indicator'));
      expect(item('A')).toHaveAttribute('aria-expanded', 'false');
      expect(item('A')).toHaveAttribute('aria-selected', 'false');
    });
  });

  describe('selection', () => {
    it('selects one item at a time in single mode', async () => {
      const user = userEvent.setup();
      const onValueChange = jest.fn();
      render(<FileTree onValueChange={onValueChange} />);
      await user.click(screen.getByTestId('row-readme'));
      expect(onValueChange).toHaveBeenLastCalledWith(['readme']);
      expect(item('Readme')).toHaveAttribute('aria-selected', 'true');
      expect(item('Readme')).toHaveAttribute('data-selected', '');
      await user.click(screen.getByTestId('row-readme'));
      expect(onValueChange).toHaveBeenCalledTimes(1);
      await user.click(screen.getByTestId('row-images'));
      expect(onValueChange).toHaveBeenLastCalledWith(['images']);
      expect(item('Readme')).toHaveAttribute('aria-selected', 'false');
    });

    it('toggles items in multiple mode', async () => {
      const user = userEvent.setup();
      const onValueChange = jest.fn();
      render(<FileTree selectionMode="multiple" defaultValue={['readme']} onValueChange={onValueChange} />);
      expect(screen.getByRole('tree')).toHaveAttribute('aria-multiselectable', 'true');
      await user.click(screen.getByTestId('row-images'));
      expect(onValueChange).toHaveBeenLastCalledWith(['readme', 'images']);
      await user.click(screen.getByTestId('row-readme'));
      expect(onValueChange).toHaveBeenLastCalledWith(['images']);
    });

    it('follows the controlled value prop', async () => {
      const user = userEvent.setup();
      const onValueChange = jest.fn();
      render(<FileTree value={['readme']} onValueChange={onValueChange} />);
      await user.click(screen.getByTestId('row-images'));
      expect(onValueChange).toHaveBeenCalledWith(['images']);
      expect(item('Readme')).toHaveAttribute('aria-selected', 'true');
    });

    it('does not select in none mode', async () => {
      const user = userEvent.setup();
      const onValueChange = jest.fn();
      render(<FileTree selectionMode="none" onValueChange={onValueChange} />);
      await user.click(screen.getByTestId('row-readme'));
      expect(onValueChange).not.toHaveBeenCalled();
    });
  });

  describe('disabled', () => {
    it('ignores presses on a disabled item and its descendants', async () => {
      const user = userEvent.setup();
      const onValueChange = jest.fn();
      const onExpandedChange = jest.fn();
      render(
        <Tree aria-label="t" defaultExpanded={['a']} onValueChange={onValueChange} onExpandedChange={onExpandedChange}>
          <Item value="a" label="A" disabled>
            <Item value="b" label="B" />
          </Item>
        </Tree>,
      );
      expect(item('A')).toHaveAttribute('aria-disabled', 'true');
      expect(item('A')).toHaveAttribute('data-disabled', '');
      expect(item('B')).toHaveAttribute('aria-disabled', 'true');
      await user.click(screen.getByTestId('row-a'));
      await user.click(screen.getByTestId('indicator-a'));
      await user.click(screen.getByTestId('row-b'));
      expect(onValueChange).not.toHaveBeenCalled();
      expect(onExpandedChange).not.toHaveBeenCalled();
    });

    it('disables every item with the root disabled prop', () => {
      render(<FileTree disabled />);
      expect(screen.getByRole('tree')).toHaveAttribute('aria-disabled', 'true');
      expect(item('Readme')).toHaveAttribute('aria-disabled', 'true');
      expect(item('Readme')).toHaveAttribute('tabindex', '-1');
    });
  });

  describe('checkboxes', () => {
    it('renders checkboxes only when checkable', () => {
      const { rerender } = render(<FileTree />);
      expect(screen.queryByTestId('checkbox-readme')).not.toBeInTheDocument();
      expect(item('Readme')).not.toHaveAttribute('aria-checked');
      rerender(<FileTree checkable />);
      expect(screen.getByTestId('checkbox-readme')).toHaveAttribute('aria-hidden', 'true');
      expect(item('Readme')).toHaveAttribute('aria-checked', 'false');
    });

    it('cascades down and up with the all strategy', async () => {
      const user = userEvent.setup();
      const onCheckedChange = jest.fn();
      render(<FileTree checkable defaultExpanded={['docs', 'archive']} onCheckedChange={onCheckedChange} />);
      await user.click(screen.getByTestId('checkbox-docs'));
      expect(onCheckedChange).toHaveBeenLastCalledWith(['docs', 'cv', 'letter', 'archive', 'old']);
      expect(item('Documents')).toHaveAttribute('aria-checked', 'true');
      expect(item('Old')).toHaveAttribute('aria-checked', 'true');
      expect(screen.getByTestId('checkbox-docs')).toHaveAttribute('data-checked', '');

      await user.click(screen.getByTestId('checkbox-old'));
      expect(onCheckedChange).toHaveBeenLastCalledWith(['cv', 'letter']);
      expect(item('Documents')).toHaveAttribute('aria-checked', 'mixed');
      expect(item('Documents')).toHaveAttribute('data-indeterminate', '');
      expect(item('Archive')).toHaveAttribute('aria-checked', 'false');

      await user.click(screen.getByTestId('checkbox-old'));
      expect(onCheckedChange).toHaveBeenLastCalledWith(['docs', 'cv', 'letter', 'archive', 'old']);
    });

    it('reports only leaves with the leaf strategy', async () => {
      const user = userEvent.setup();
      const onCheckedChange = jest.fn();
      render(<FileTree checkable checkStrategy="leaf" onCheckedChange={onCheckedChange} />);
      await user.click(screen.getByTestId('checkbox-docs'));
      expect(onCheckedChange).toHaveBeenLastCalledWith(['cv', 'letter', 'old']);
    });

    it('checks a listed branch subtree from defaultChecked', () => {
      render(<FileTree checkable defaultChecked={['images']} defaultExpanded={['images']} />);
      expect(item('Images')).toHaveAttribute('aria-checked', 'true');
      expect(item('Cat')).toHaveAttribute('aria-checked', 'true');
    });

    it('does not cascade with the independent strategy', async () => {
      const user = userEvent.setup();
      const onCheckedChange = jest.fn();
      render(<FileTree checkable checkStrategy="independent" defaultExpanded={['images']} onCheckedChange={onCheckedChange} />);
      await user.click(screen.getByTestId('checkbox-images'));
      expect(onCheckedChange).toHaveBeenLastCalledWith(['images']);
      expect(item('Cat')).toHaveAttribute('aria-checked', 'false');
      await user.click(screen.getByTestId('checkbox-images'));
      expect(onCheckedChange).toHaveBeenLastCalledWith([]);
    });

    it('skips disabled descendants and keeps values of unregistered items', async () => {
      const user = userEvent.setup();
      const onCheckedChange = jest.fn();
      render(
        <Tree aria-label="t" checkable defaultChecked={['ghost']} onCheckedChange={onCheckedChange}>
          <Item value="a" label="A">
            <Item value="b" label="B" />
            <Item value="c" label="C" disabled />
          </Item>
          <Item value="d" label="D">
            <Item value="e" label="E" disabled />
          </Item>
        </Tree>,
      );
      await user.click(screen.getByTestId('checkbox-a'));
      expect(onCheckedChange).toHaveBeenLastCalledWith(['a', 'b', 'ghost']);
      await user.click(screen.getByTestId('checkbox-d'));
      expect(onCheckedChange).toHaveBeenLastCalledWith(['a', 'b', 'd', 'ghost']);
      await user.click(screen.getByTestId('checkbox-c'));
      expect(onCheckedChange).toHaveBeenCalledTimes(2);
    });

    it('checks on row press when selection is off', async () => {
      const user = userEvent.setup();
      const onCheckedChange = jest.fn();
      render(<FileTree checkable selectionMode="none" onCheckedChange={onCheckedChange} />);
      await user.click(screen.getByTestId('row-readme'));
      expect(onCheckedChange).toHaveBeenLastCalledWith(['readme']);
    });

    it('follows the controlled checked prop', async () => {
      const user = userEvent.setup();
      const onCheckedChange = jest.fn();
      render(<FileTree checkable checked={[]} onCheckedChange={onCheckedChange} />);
      await user.click(screen.getByTestId('checkbox-readme'));
      expect(onCheckedChange).toHaveBeenCalledWith(['readme']);
      expect(item('Readme')).toHaveAttribute('aria-checked', 'false');
    });

    it('lets a consumer onClick cancel the checkbox press', async () => {
      const user = userEvent.setup();
      const onCheckedChange = jest.fn();
      render(
        <Tree aria-label="t" checkable onCheckedChange={onCheckedChange}>
          <TreeItem value="a">
            <TreeItemContent>
              <TreeItemCheckbox data-testid="box" onClick={event => event.preventDefault()}>
                {state => String(state.checkedState)}
              </TreeItemCheckbox>
              A
            </TreeItemContent>
          </TreeItem>
        </Tree>,
      );
      await user.click(screen.getByTestId('box'));
      expect(onCheckedChange).not.toHaveBeenCalled();
      expect(screen.getByTestId('box')).toHaveTextContent('false');
    });
  });

  describe('keyboard', () => {
    it('puts a single item in the tab sequence', async () => {
      const user = userEvent.setup();
      render(<FileTree defaultValue={['images']} />);
      expect(item('Images')).toHaveAttribute('tabindex', '0');
      expect(item('Documents')).toHaveAttribute('tabindex', '-1');
      await user.tab();
      expect(item('Images')).toHaveFocus();
    });

    it('moves between visible items and expands / collapses with arrows', async () => {
      const user = userEvent.setup();
      const onExpandedChange = jest.fn();
      render(<FileTree onExpandedChange={onExpandedChange} />);
      await user.tab();
      expect(item('Documents')).toHaveFocus();
      await user.keyboard('{ArrowDown}');
      expect(item('Images')).toHaveFocus();
      await user.keyboard('{ArrowUp}');
      expect(item('Documents')).toHaveFocus();
      await user.keyboard('{ArrowRight}');
      expect(onExpandedChange).toHaveBeenLastCalledWith(['docs']);
      expect(item('Documents')).toHaveFocus();
      await user.keyboard('{ArrowRight}');
      expect(item('CV')).toHaveFocus();
      await user.keyboard('{ArrowRight}');
      expect(item('CV')).toHaveFocus();
      await user.keyboard('{ArrowLeft}');
      expect(item('Documents')).toHaveFocus();
      await user.keyboard('{ArrowLeft}');
      expect(onExpandedChange).toHaveBeenLastCalledWith([]);
      await user.keyboard('{ArrowLeft}');
      expect(item('Documents')).toHaveFocus();
      await user.keyboard('{End}');
      expect(item('Readme')).toHaveFocus();
      await user.keyboard('{ArrowDown}');
      expect(item('Readme')).toHaveFocus();
      await user.keyboard('{Home}');
      expect(item('Documents')).toHaveFocus();
    });

    it('selects with Enter and Space, and checks with Space when checkable', async () => {
      const user = userEvent.setup();
      const onValueChange = jest.fn();
      const onCheckedChange = jest.fn();
      const { unmount } = render(<FileTree onValueChange={onValueChange} />);
      await user.tab();
      await user.keyboard('{Enter}');
      expect(onValueChange).toHaveBeenLastCalledWith(['docs']);
      expect(item('Documents')).toHaveAttribute('aria-expanded', 'true');
      await user.keyboard('{End}');
      await user.keyboard(' ');
      expect(onValueChange).toHaveBeenLastCalledWith(['readme']);
      unmount();

      render(<FileTree checkable onCheckedChange={onCheckedChange} />);
      await user.tab();
      await user.keyboard(' ');
      expect(onCheckedChange).toHaveBeenLastCalledWith(['docs', 'cv', 'letter', 'archive', 'old']);
    });

    it('expands all sibling branches with *', async () => {
      const user = userEvent.setup();
      const onExpandedChange = jest.fn();
      render(<FileTree onExpandedChange={onExpandedChange} />);
      await user.tab();
      await user.keyboard('*');
      expect(onExpandedChange).toHaveBeenLastCalledWith(['docs', 'images']);
      onExpandedChange.mockClear();
      await user.keyboard('*');
      expect(onExpandedChange).not.toHaveBeenCalled();
    });

    it('moves by type-ahead', async () => {
      const user = userEvent.setup();
      render(<FileTree />);
      await user.tab();
      await user.keyboard('r');
      expect(item('Readme')).toHaveFocus();
    });

    it('extends the selection with Shift+Arrow and selects all with Ctrl+A in multiple mode', async () => {
      const user = userEvent.setup();
      const onValueChange = jest.fn();
      render(<FileTree selectionMode="multiple" onValueChange={onValueChange} />);
      await user.tab();
      await user.keyboard('{Shift>}{ArrowDown}{/Shift}');
      expect(onValueChange).toHaveBeenLastCalledWith(['images']);
      expect(item('Images')).toHaveFocus();
      await user.keyboard('{Control>}a{/Control}');
      expect(onValueChange).toHaveBeenLastCalledWith(['docs', 'images', 'readme']);
    });

    it('skips disabled items and ignores keys pressed outside an item', async () => {
      const user = userEvent.setup();
      const onKeyDown = jest.fn();
      render(
        <Tree aria-label="t" onKeyDown={onKeyDown}>
          <Item value="a" label="A" />
          <Item value="b" label="B" disabled />
          <Item value="c" label="C" />
        </Tree>,
      );
      await user.tab();
      await user.keyboard('{ArrowDown}');
      expect(item('C')).toHaveFocus();
      expect(onKeyDown).toHaveBeenCalled();
    });

    it('lets a consumer onKeyDown cancel the key', async () => {
      const user = userEvent.setup();
      render(
        <Tree aria-label="t" onKeyDown={event => event.preventDefault()}>
          <Item value="a" label="A" />
          <Item value="b" label="B" />
        </Tree>,
      );
      await user.tab();
      await user.keyboard('{ArrowDown}');
      expect(item('A')).toHaveFocus();
    });

    it('moves the tab stop to a clicked item', async () => {
      const user = userEvent.setup();
      render(<FileTree selectionMode="none" />);
      await user.click(screen.getByTestId('row-readme'));
      expect(item('Readme')).toHaveAttribute('tabindex', '0');
    });
  });

  describe('lazy loading', () => {
    const LazyTree = ({ load }: { load: (value: string) => Promise<unknown> | void }) => {
      const [loaded, setLoaded] = useState(false);
      return (
        <Tree
          aria-label="t"
          onLoadChildren={value => {
            const result = load(value);
            if (result) return result.then(() => setLoaded(true));
            return result;
          }}
        >
          <Item value="remote" label="Remote" hasChildren>
            {loaded ? <Item value="child" label="Child" /> : null}
          </Item>
        </Tree>
      );
    };

    it('asks for children of an unloaded branch and marks it busy', async () => {
      const user = userEvent.setup();
      let resolve: () => void = () => {};
      const load = jest.fn(() => new Promise<void>(done => (resolve = done)));
      render(<LazyTree load={load} />);
      expect(item('Remote')).toHaveAttribute('aria-expanded', 'false');
      await user.click(screen.getByTestId('row-remote'));
      expect(load).toHaveBeenCalledWith('remote');
      expect(item('Remote')).toHaveAttribute('aria-busy', 'true');
      expect(item('Remote')).toHaveAttribute('data-loading', '');
      await act(async () => resolve());
      expect(item('Remote')).not.toHaveAttribute('aria-busy');
      expect(item('Child')).toBeVisible();
      await user.click(screen.getByTestId('row-remote'));
      await user.click(screen.getByTestId('row-remote'));
      expect(load).toHaveBeenCalledTimes(1);
    });

    it('collapses the branch when loading fails so it can retry', async () => {
      const user = userEvent.setup();
      let reject: () => void = () => {};
      const load = jest.fn(() => new Promise<void>((_, fail) => (reject = fail)));
      render(<LazyTree load={load} />);
      await user.click(screen.getByTestId('row-remote'));
      expect(item('Remote')).toHaveAttribute('aria-expanded', 'true');
      await user.click(screen.getByTestId('indicator-remote'));
      await user.click(screen.getByTestId('indicator-remote'));
      expect(load).toHaveBeenCalledTimes(1);
      await act(async () => reject());
      expect(item('Remote')).toHaveAttribute('aria-expanded', 'false');
      await user.click(screen.getByTestId('row-remote'));
      expect(load).toHaveBeenCalledTimes(2);
    });

    it('accepts a loader that returns nothing', async () => {
      const user = userEvent.setup();
      const load = jest.fn();
      render(<LazyTree load={load} />);
      await user.click(screen.getByTestId('row-remote'));
      expect(load).toHaveBeenCalledWith('remote');
      expect(item('Remote')).not.toHaveAttribute('aria-busy');
    });

    it('treats hasChildren={false} as a leaf', () => {
      render(
        <Tree aria-label="t">
          <Item value="a" label="A" hasChildren={false}>
            <Item value="b" label="B" />
          </Item>
        </Tree>,
      );
      expect(item('A')).not.toHaveAttribute('aria-expanded');
    });
  });
});
