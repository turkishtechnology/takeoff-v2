import { act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState, type ReactNode } from 'react';
import { axe } from 'vitest-axe';
import { describe, expect, it, vi } from 'vitest';

import { TakeoffSparProvider } from '../../provider';
import { render, screen } from '../../test-utils';

import { TreeView, type TreeViewProps } from './index';

const Node = ({ value, label, disabled, hasChildren, children }: { value: string; label: string; disabled?: boolean; hasChildren?: boolean; children?: ReactNode }) => (
  <TreeView.Item value={value} disabled={disabled} hasChildren={hasChildren}>
    <TreeView.ItemContent data-testid={`row-${value}`}>
      <TreeView.ItemIcon>
        <svg data-testid={`icon-${value}`} />
      </TreeView.ItemIcon>
      <TreeView.ItemLabel>{label}</TreeView.ItemLabel>
    </TreeView.ItemContent>
    {children && <TreeView.Group data-testid={`group-${value}`}>{children}</TreeView.Group>}
  </TreeView.Item>
);

const Files = (props: Partial<TreeViewProps>) => (
  <TreeView aria-label="Files" {...props}>
    <Node value="docs" label="Documents">
      <Node value="cv" label="CV" />
      <Node value="letter" label="Letter" />
    </Node>
    <Node value="readme" label="Readme" />
  </TreeView>
);

const root = (container: HTMLElement) => container.querySelector('.tk-tree-view') as HTMLElement;
const item = (name: string) => screen.getByRole('treeitem', { name: new RegExp(`^${name}`) });
const row = (value: string) => screen.getByTestId(`row-${value}`);

describe('TreeView (compound)', () => {
  describe('rendering', () => {
    it('renders the tree anatomy with tk-* classes and data-slot', () => {
      const { container } = render(<Files defaultExpanded={['docs']} />);
      const tree = screen.getByRole('tree', { name: 'Files' });
      expect(tree).toHaveClass('tk-tree-view');
      expect(tree).toHaveAttribute('data-slot', 'root');
      expect(item('Documents')).toHaveClass('tk-tree-view-item');
      expect(row('docs')).toHaveClass('tk-tree-view-item-content');
      expect(screen.getByTestId('group-docs')).toHaveClass('tk-tree-view-group');
      expect(screen.getByTestId('icon-docs').parentElement).toHaveClass('tk-tree-view-item-icon');
      expect(screen.getByTestId('icon-docs').parentElement).toHaveAttribute('aria-hidden', 'true');
      expect(screen.getByText('Documents')).toHaveClass('tk-tree-view-item-label');
      expect(container.querySelectorAll('.tk-tree-view-item-indicator')).toHaveLength(1);
      expect(row('docs').querySelector('.tk-tree-view-item-indicator')).toHaveAttribute('data-slot', 'indicator');
      expect(container.querySelector('.tk-tree-view-item-checkbox')).toBeNull();
    });

    it('emits the default visual data-* hooks', () => {
      const { container } = render(<Files />);
      expect(root(container)).toHaveAttribute('data-size', 'base');
      expect(root(container)).toHaveAttribute('data-type', 'basic');
      expect(root(container)).toHaveAttribute('data-pointer', '');
    });

    it('emits size, type and pointer from props', () => {
      const { container } = render(<Files size="large" type="light" showPointer={false} />);
      expect(root(container)).toHaveAttribute('data-size', 'large');
      expect(root(container)).toHaveAttribute('data-type', 'light');
      expect(root(container)).not.toHaveAttribute('data-pointer');
    });

    it('forwards refs and the as prop', () => {
      const ref = createRef<HTMLUListElement>();
      const { container } = render(
        <TreeView ref={ref} aria-label="t">
          <TreeView.Item as="div" value="a">
            <TreeView.ItemContent>
              <TreeView.ItemIcon as="i" data-testid="icon" />
              <TreeView.ItemLabel as="strong">A</TreeView.ItemLabel>
            </TreeView.ItemContent>
          </TreeView.Item>
        </TreeView>,
      );
      expect(ref.current).toBe(root(container));
      expect(container.querySelector('[role="treeitem"]')?.tagName).toBe('DIV');
      expect(screen.getByTestId('icon').tagName).toBe('I');
      expect(screen.getByText('A').tagName).toBe('STRONG');
    });
  });

  describe('behavior (Spar)', () => {
    it('expands, selects and reports both (uncontrolled)', async () => {
      const user = userEvent.setup();
      const onExpandedChange = vi.fn();
      const onValueChange = vi.fn();
      render(<Files onExpandedChange={onExpandedChange} onValueChange={onValueChange} />);
      await user.click(row('docs'));
      expect(onExpandedChange).toHaveBeenCalledWith(['docs']);
      expect(onValueChange).toHaveBeenCalledWith(['docs']);
      expect(item('Documents')).toHaveAttribute('aria-expanded', 'true');
      expect(item('Documents')).toHaveAttribute('data-state', 'open');
      expect(item('Documents')).toHaveAttribute('data-selected', '');
    });

    it('follows controlled expanded and value', async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Files expanded={['docs']} value={['cv']} onValueChange={onValueChange} />);
      expect(item('CV')).toHaveAttribute('aria-selected', 'true');
      await user.click(row('readme'));
      expect(onValueChange).toHaveBeenCalledWith(['readme']);
      expect(item('CV')).toHaveAttribute('aria-selected', 'true');
    });

    it('renders checkboxes that cascade when checkable', async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      const { container } = render(<Files checkable defaultExpanded={['docs']} onCheckedChange={onCheckedChange} />);
      const boxes = container.querySelectorAll('.tk-tree-view-item-checkbox');
      expect(boxes).toHaveLength(4);
      expect(boxes[0]).toHaveAttribute('aria-hidden', 'true');
      await user.click(row('cv').querySelector('.tk-tree-view-item-checkbox') as HTMLElement);
      expect(onCheckedChange).toHaveBeenLastCalledWith(['cv']);
      expect(item('Documents')).toHaveAttribute('aria-checked', 'mixed');
      expect(row('docs').querySelector('.tk-tree-view-item-checkbox')).toHaveAttribute('data-indeterminate', '');
      expect(row('docs').querySelector('.tk-tree-view-item-checkbox-icon svg')).toBeInTheDocument();
      await user.click(row('letter').querySelector('.tk-tree-view-item-checkbox') as HTMLElement);
      expect(onCheckedChange).toHaveBeenLastCalledWith(['docs', 'cv', 'letter']);
      expect(row('docs').querySelector('.tk-tree-view-item-checkbox')).toHaveAttribute('data-checked', '');
    });

    it('toggles only from the indicator with toggleTrigger="icon"', async () => {
      const user = userEvent.setup();
      render(<Files toggleTrigger="icon" />);
      await user.click(row('docs'));
      expect(item('Documents')).toHaveAttribute('aria-expanded', 'false');
      await user.click(row('docs').querySelector('.tk-tree-view-item-indicator') as HTMLElement);
      expect(item('Documents')).toHaveAttribute('aria-expanded', 'true');
    });

    it('navigates with the keyboard', async () => {
      const user = userEvent.setup();
      render(<Files />);
      await user.tab();
      expect(item('Documents')).toHaveFocus();
      await user.keyboard('{ArrowRight}{ArrowDown}');
      expect(item('CV')).toHaveFocus();
    });

    it('shows the spinner while a lazy branch loads', async () => {
      const user = userEvent.setup();
      let resolve: () => void = () => {};
      const Lazy = () => {
        const [loaded, setLoaded] = useState(false);
        return (
          <TreeView aria-label="t" onLoadChildren={() => new Promise<void>(done => (resolve = done)).then(() => setLoaded(true))}>
            <Node value="remote" label="Remote" hasChildren>
              {loaded ? <Node value="child" label="Child" /> : null}
            </Node>
          </TreeView>
        );
      };
      render(<Lazy />);
      await user.click(row('remote'));
      expect(item('Remote')).toHaveAttribute('aria-busy', 'true');
      expect(row('remote').querySelector('.tk-tree-view-item-spinner')).toBeInTheDocument();
      await act(async () => resolve());
      expect(row('remote').querySelector('.tk-tree-view-item-spinner')).toBeNull();
      expect(item('Child')).toBeVisible();
    });

    it('passes the item state to function children', () => {
      render(
        <TreeView aria-label="t" defaultValue={['a']}>
          <TreeView.Item value="a">
            <TreeView.ItemContent>{state => <TreeView.ItemLabel>{state.isSelected ? 'selected' : 'idle'}</TreeView.ItemLabel>}</TreeView.ItemContent>
          </TreeView.Item>
        </TreeView>,
      );
      expect(screen.getByText('selected')).toBeInTheDocument();
    });

    it('disables every item with disabled', () => {
      render(<Files disabled />);
      expect(screen.getByRole('tree')).toHaveAttribute('data-disabled', '');
      expect(item('Readme')).toHaveAttribute('aria-disabled', 'true');
      expect(row('readme')).toHaveAttribute('data-disabled', '');
    });
  });

  describe('customization', () => {
    it('applies provider theme defaultProps, classes and slotProps', () => {
      const { container } = render(
        <TakeoffSparProvider
          components={{
            TreeView: { defaultProps: { size: 'small', type: 'divided' }, className: 'theme-root' },
            TreeViewItem: { className: 'theme-item' },
            TreeViewItemContent: { classNames: { root: 'theme-row', indicator: 'theme-indicator' }, slotProps: { indicator: { title: 'theme-indicator' } } },
            TreeViewItemIcon: { className: 'theme-icon' },
            TreeViewItemLabel: { className: 'theme-label' },
            TreeViewGroup: { className: 'theme-group' },
          }}
        >
          <Files defaultExpanded={['docs']} />
        </TakeoffSparProvider>,
      );
      expect(root(container)).toHaveAttribute('data-size', 'small');
      expect(root(container)).toHaveAttribute('data-type', 'divided');
      expect(root(container)).toHaveClass('theme-root');
      expect(item('Documents')).toHaveClass('theme-item');
      expect(row('docs')).toHaveClass('theme-row');
      const indicator = row('docs').querySelector('.tk-tree-view-item-indicator');
      expect(indicator).toHaveClass('theme-indicator');
      expect(indicator).toHaveAttribute('title', 'theme-indicator');
      expect(screen.getByTestId('icon-docs').parentElement).toHaveClass('theme-icon');
      expect(screen.getByText('Documents')).toHaveClass('theme-label');
      expect(screen.getByTestId('group-docs')).toHaveClass('theme-group');
    });

    it('lets instance props, classes and slotProps win over theme layers', () => {
      const { container } = render(
        <TakeoffSparProvider components={{ TreeView: { defaultProps: { size: 'small' }, slotProps: { root: { title: 'theme' } } } }}>
          <TreeView aria-label="t" size="large" className="mine" slotProps={{ root: { title: 'instance' } }} checkable>
            <TreeView.Item value="a">
              <TreeView.ItemContent classNames={{ checkbox: 'box', checkboxIcon: 'glyph' }} slotProps={{ checkbox: { title: 'box-title' } }}>
                A
              </TreeView.ItemContent>
            </TreeView.Item>
          </TreeView>
        </TakeoffSparProvider>,
      );
      expect(root(container)).toHaveAttribute('data-size', 'large');
      expect(root(container)).toHaveClass('tk-tree-view', 'mine');
      expect(root(container)).toHaveAttribute('title', 'instance');
      expect(container.querySelector('.tk-tree-view-item-checkbox')).toHaveClass('box');
      expect(container.querySelector('.tk-tree-view-item-checkbox')).toHaveAttribute('title', 'box-title');
      expect(container.querySelector('.tk-tree-view-item-checkbox-icon')).toHaveClass('glyph');
    });

    it('keeps the canonical data-* hooks and aria-hidden above slotProps', () => {
      const { container } = render(
        <TreeView aria-label="t" slotProps={{ root: { 'data-size': 'bogus' } as Record<string, string> }}>
          <TreeView.Item value="a">
            <TreeView.ItemContent>
              <TreeView.ItemIcon slotProps={{ root: { 'aria-hidden': false } }} data-testid="icon" />A
            </TreeView.ItemContent>
          </TreeView.Item>
        </TreeView>,
      );
      expect(root(container)).toHaveAttribute('data-size', 'base');
      expect(screen.getByTestId('icon')).toHaveAttribute('aria-hidden', 'true');
    });
  });

  describe('context boundary', () => {
    it.each([
      ['TreeView.Item', () => <TreeView.Item value="a" />],
      ['TreeView.ItemContent', () => <TreeView.ItemContent />],
      ['TreeView.ItemIcon', () => <TreeView.ItemIcon />],
      ['TreeView.ItemLabel', () => <TreeView.ItemLabel />],
      ['TreeView.Group', () => <TreeView.Group />],
    ])('throws the safe-context error naming %s outside the root', (name, renderLoose) => {
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      expect(() => render(renderLoose())).toThrow(`${name} must be used within TreeViewProvider`);
      spy.mockRestore();
    });
  });

  describe('accessibility', () => {
    it('has no a11y violations', async () => {
      const { container } = render(<Files defaultExpanded={['docs']} defaultValue={['cv']} />);
      expect(await axe(container)).toHaveNoViolations();
    });

    it('has no a11y violations when checkable and multi-select', async () => {
      const { container } = render(<Files checkable selectionMode="multiple" defaultExpanded={['docs']} defaultChecked={['cv']} />);
      expect(await axe(container)).toHaveNoViolations();
    });
  });
});
