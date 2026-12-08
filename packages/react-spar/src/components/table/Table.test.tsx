import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { axe } from 'vitest-axe';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProvider as render, screen, within } from '../../test-utils';
import { Table } from './Table';
import { TableBody } from './TableBody';
import type { TableColumnDef } from './types';
import { type User, setupTableTestEnv, users, baseColumns, getRowId, manyUsers, nameColumns, bodyRowTexts } from './Table.test-helpers';

setupTableTestEnv();

describe('Table (props-first)', () => {
  describe('rendering', () => {
    it('renders a native table with header + body and the root slot contract', () => {
      const { container } = render(<Table data={users} columns={baseColumns} getRowId={getRowId} />);

      const root = container.querySelector('[data-slot="root"]');
      expect(root).toHaveClass('tk-table');
      expect(root).toHaveAttribute('data-size', 'base');
      const viewport = container.querySelector('[data-slot="table-viewport"]');
      expect(viewport).toHaveClass('tk-table-viewport');
      expect(viewport).toContainElement(container.querySelector('table'));
      expect(screen.getAllByRole('columnheader')).toHaveLength(4);
      // 3 data rows (header row is in a separate rowgroup but still a row).
      expect(within(container.querySelector('tbody') as HTMLElement).getAllByRole('row')).toHaveLength(3);
    });

    it('resolves dot-path and function accessors', () => {
      render(<Table data={users} columns={baseColumns} getRowId={getRowId} />);
      expect(screen.getByText('London')).toBeInTheDocument(); // profile.city
      expect(screen.getByText('42')).toBeInTheDocument(); // () => row.age
    });

    it('renders a custom cell render-prop (content owner) inside the Table-owned cell container', () => {
      const columns: TableColumnDef<User>[] = [
        { id: 'role', header: 'Role', accessor: 'role', cell: ({ row }) => <span data-testid="badge">{row.original.role.toUpperCase()}</span> },
      ];
      render(<Table data={users} columns={columns} getRowId={getRowId} />);

      const badge = screen.getAllByTestId('badge')[0];
      expect(badge).toHaveTextContent('ADMIN');
      expect(badge.closest('td')).toHaveAttribute('data-slot', 'cell');
    });

    it('falls back to a stringified value (and warns) when an accessor returns an object with no cell render-prop', () => {
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
      // Accessor returns a plain object and the column has no `cell` — would
      // otherwise throw "Objects are not valid as a React child".
      const columns: TableColumnDef<User>[] = [{ id: 'profile', header: 'Profile', accessor: row => row.profile }];

      expect(() => render(<Table data={users} columns={columns} getRowId={getRowId} />)).not.toThrow();
      expect(screen.getByText('{"city":"London"}')).toBeInTheDocument();
      expect(consoleError).toHaveBeenCalledWith(expect.stringContaining('non-renderable object value'));
      consoleError.mockRestore();
    });

    it('emits density + striped visual hooks on the root', () => {
      const { container } = render(<Table data={users} columns={baseColumns} getRowId={getRowId} size="small" striped bordered />);
      const root = container.querySelector('[data-slot="root"]');
      expect(root).toHaveAttribute('data-size', 'small');
      expect(root).toHaveAttribute('data-striped', '');
      expect(root).toHaveAttribute('data-bordered', '');
    });

    it('renders the empty state when there are no rows', () => {
      render(<Table data={[]} columns={baseColumns} getRowId={getRowId} emptyState={<span>Nothing here</span>} />);
      expect(screen.getByText('Nothing here')).toBeInTheDocument();
    });

    it('falls back to the default "No data" copy in a full-width cell spanning the utility columns', () => {
      const { container } = render(<Table data={[]} columns={baseColumns} getRowId={getRowId} selection={{ mode: 'multiple' }} expansion={{ render: () => null }} />);

      const empty = container.querySelector('td[data-slot="empty"]');
      expect(empty).toHaveClass('tk-table-empty');
      expect(empty).toHaveTextContent('No data');
      // 4 data columns + selection + expand utility columns.
      expect(empty).toHaveAttribute('colspan', '6');
    });

    it('emits data-sticky-header on the root only when stickyHeader is set', () => {
      const { container, rerender } = render(<Table data={users} columns={baseColumns} getRowId={getRowId} />);
      const root = container.querySelector('[data-slot="root"]');
      expect(root).not.toHaveAttribute('data-sticky-header');
      expect(root).not.toHaveAttribute('data-striped');
      expect(root).not.toHaveAttribute('data-bordered');

      rerender(<Table data={users} columns={baseColumns} getRowId={getRowId} stickyHeader />);
      expect(root).toHaveAttribute('data-sticky-header', '');
    });

    it('emits data-align on body + header cells and lets meta.headerAlign override the header only', () => {
      const columns: TableColumnDef<User>[] = [
        { id: 'name', header: 'Name', accessor: 'name', align: 'center', meta: { headerAlign: 'start', className: 'name-td', headerClassName: 'name-th' } },
        { id: 'age', header: 'Age', accessor: 'age', align: 'end' },
      ];
      const { container } = render(<Table data={users} columns={columns} getRowId={getRowId} />);
      const [nameHeader, ageHeader] = screen.getAllByRole('columnheader');
      const [nameCell, ageCell] = Array.from(container.querySelectorAll('tbody tr:first-child td'));

      expect(nameHeader).toHaveAttribute('data-align', 'start');
      expect(nameCell).toHaveAttribute('data-align', 'center');
      expect(ageHeader).toHaveAttribute('data-align', 'end');
      expect(ageCell).toHaveAttribute('data-align', 'end');
      // meta.className / meta.headerClassName land on the td / th owner nodes.
      expect(nameCell).toHaveClass('tk-table-cell', 'name-td');
      expect(nameHeader).toHaveClass('tk-table-header-cell', 'name-th');
      expect(nameHeader).not.toHaveClass('name-td');
      expect(ageCell).not.toHaveClass('name-td');
    });

    it('renders every header as a scoped column header and forwards ref to the root node', () => {
      const ref = createRef<HTMLDivElement>();
      const { container } = render(<Table ref={ref} data={users} columns={baseColumns} getRowId={getRowId} className="instance-root" />);

      const root = container.querySelector('[data-slot="root"]');
      expect(ref.current).toBe(root);
      expect(root).toHaveClass('tk-table', 'instance-root');
      for (const header of screen.getAllByRole('columnheader')) expect(header).toHaveAttribute('scope', 'col');
    });

    it('renders a header render-prop with the TanStack header context', () => {
      const columns: TableColumnDef<User>[] = [{ id: 'name', header: ({ column }) => <span data-testid="hdr">Col {column.id}</span>, accessor: 'name' }];
      render(<Table data={users} columns={columns} getRowId={getRowId} />);
      expect(screen.getByTestId('hdr')).toHaveTextContent('Col name');
      expect(screen.getByTestId('hdr').closest('th')).toHaveAttribute('data-slot', 'header-cell');
    });

    it('does not crash when an object accessor value cannot be JSON-serialized', () => {
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
      const circular: Record<string, unknown> = {};
      circular.self = circular;
      const columns: TableColumnDef<User>[] = [{ id: 'circular', header: 'Circular', accessor: () => circular }];

      const { container } = render(<Table data={users.slice(0, 1)} columns={columns} getRowId={getRowId} />);
      expect(container.querySelector('td[data-slot="cell"]')).toHaveTextContent('[object Object]');
      expect(consoleError).toHaveBeenCalledWith(expect.stringContaining('Column "circular" resolved to a non-renderable object value'));
    });

    it('emits the canonical tk-* class and data-slot on every Table-owned anatomy node, with no state hooks by default', () => {
      const columns: TableColumnDef<User>[] = [
        { id: 'name', header: 'Name', accessor: 'name', sortable: true, filter: 'text' },
        { id: 'role', header: 'Role', accessor: 'role' },
      ];
      const { container } = render(
        <Table
          data={manyUsers}
          columns={columns}
          getRowId={getRowId}
          selection={{ mode: 'multiple' }}
          expansion={{ defaultValue: { '1': true }, render: row => <span>Detail for {row.name}</span> }}
          pagination={{ pageSize: 5 }}
          loading
        />,
      );
      const anatomy: [slot: string, className: string, tagName: string][] = [
        ['table', 'tk-table-table', 'TABLE'],
        ['header', 'tk-table-header', 'THEAD'],
        ['header-row', 'tk-table-header-row', 'TR'],
        ['header-cell', 'tk-table-header-cell', 'TH'],
        ['header-content', 'tk-table-header-content', 'DIV'],
        ['sort-trigger', 'tk-table-sort-trigger', 'BUTTON'],
        ['sort-icon', 'tk-table-sort-icon', 'SPAN'],
        ['body', 'tk-table-body', 'TBODY'],
        ['row', 'tk-table-row', 'TR'],
        ['cell', 'tk-table-cell', 'TD'],
        ['expand-button', 'tk-table-expand-button', 'BUTTON'],
        ['expanded-row', 'tk-table-expanded-row', 'TR'],
        ['pagination', 'tk-table-pagination', 'DIV'],
        ['pagination-info', 'tk-table-pagination-info', 'DIV'],
        ['pagination-nav', 'tk-table-pagination-nav', 'DIV'],
        ['pagination-actions', 'tk-table-pagination-actions', 'DIV'],
        ['pagination-size', 'tk-table-pagination-size', 'DIV'],
        ['pagination-go-to-page', 'tk-table-pagination-go-to-page', 'DIV'],
        ['loading', 'tk-table-loading', 'DIV'],
      ];
      for (const [slot, className, tagName] of anatomy) {
        const node = container.querySelector(`[data-slot="${slot}"]`);
        expect(node, slot).toHaveClass(className);
        expect(node?.tagName, slot).toBe(tagName);
      }

      // Structural ownership: header row under thead, controls grouped under the actions slot.
      const table = screen.getByRole('table');
      expect(container.querySelector('[data-slot="header"]')).toContainElement(container.querySelector('[data-slot="header-row"]'));
      expect(container.querySelector('[data-slot="body"]')).toContainElement(container.querySelector('[data-slot="expanded-row"]'));
      const actions = container.querySelector('[data-slot="pagination-actions"]') as HTMLElement;
      expect(actions).toContainElement(screen.getByRole('combobox', { name: 'Rows per page' }));
      expect(actions).toContainElement(screen.getByRole('spinbutton', { name: 'Go to page' }));
      expect(screen.getByRole('navigation', { name: 'Pagination' })).toContainElement(actions);
      // Pagination and the loading overlay sit beside the <table>, not inside it.
      expect(table).not.toContainElement(actions);
      expect(table).not.toContainElement(container.querySelector('[data-slot="loading"]'));

      // Opt-in hooks are absent when their props are not set.
      const nameHeader = screen.getByRole('columnheader', { name: /Name/ });
      const firstBodyCell = container.querySelector('tbody td[data-slot="cell"]') as HTMLElement;
      for (const node of [nameHeader, firstBodyCell]) {
        expect(node).not.toHaveAttribute('data-align');
        expect(node).not.toHaveAttribute('data-sticky');
        expect(node.style.position).toBe('');
      }
      expect(container.querySelectorAll('tbody tr[data-selected]')).toHaveLength(0);
      expect(screen.getByRole('button', { name: 'Filter Name' })).not.toHaveAttribute('data-active');
    });
  });

  describe('sorting', () => {
    it('toggles aria-sort and reorders rows on header activation', async () => {
      const user = userEvent.setup();
      const { container } = render(<Table data={users} columns={baseColumns} getRowId={getRowId} sorting={{}} />);

      expect(bodyRowTexts(container)).toEqual(['Ada', 'Linus', 'Grace']);

      await user.click(screen.getByRole('button', { name: 'Name' }));
      expect(screen.getByRole('columnheader', { name: /Name/ })).toHaveAttribute('aria-sort', 'ascending');
      expect(bodyRowTexts(container)).toEqual(['Ada', 'Grace', 'Linus']);

      await user.click(screen.getByRole('button', { name: 'Name' }));
      expect(screen.getByRole('columnheader', { name: /Name/ })).toHaveAttribute('aria-sort', 'descending');
      expect(bodyRowTexts(container)).toEqual(['Linus', 'Grace', 'Ada']);
    });

    it('drives a controlled sorting callback', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<Table data={users} columns={baseColumns} getRowId={getRowId} sorting={{ value: [], onChange }} />);

      await user.click(screen.getByRole('button', { name: 'Name' }));
      expect(onChange).toHaveBeenCalledWith([{ id: 'name', desc: false }]);
    });

    it('emits aria-sort, data-sortable and the sort-icon data-direction hook only on sortable headers', async () => {
      const user = userEvent.setup();
      const { container } = render(<Table data={users} columns={baseColumns} getRowId={getRowId} />);
      const nameHeader = screen.getByRole('columnheader', { name: /Name/ });
      const roleHeader = screen.getByRole('columnheader', { name: 'Role' });
      const icon = container.querySelector('[data-slot="sort-icon"]') as HTMLElement;

      expect(nameHeader).toHaveAttribute('aria-sort', 'none');
      expect(nameHeader).toHaveAttribute('data-sortable', '');
      expect(within(nameHeader).getByRole('button', { name: 'Name' })).toHaveClass('tk-table-sort-trigger');
      expect(icon).toHaveClass('tk-table-sort-icon');
      expect(icon).toHaveAttribute('aria-hidden', 'true');
      expect(icon).toHaveAttribute('data-direction', 'none');
      // Non-sortable header: no sort semantics, no button.
      expect(roleHeader).not.toHaveAttribute('aria-sort');
      expect(roleHeader).not.toHaveAttribute('data-sortable');
      expect(within(roleHeader).queryByRole('button')).toBeNull();
      expect(container.querySelectorAll('[data-slot="sort-icon"]')).toHaveLength(1);

      await user.click(screen.getByRole('button', { name: 'Name' }));
      expect(icon).toHaveAttribute('data-direction', 'asc');
      await user.click(screen.getByRole('button', { name: 'Name' }));
      expect(icon).toHaveAttribute('data-direction', 'desc');
    });

    it('toggles sorting from the keyboard (Enter and Space) on the header button', async () => {
      const user = userEvent.setup();
      const { container } = render(<Table data={users} columns={baseColumns} getRowId={getRowId} />);
      const header = screen.getByRole('columnheader', { name: /Name/ });

      screen.getByRole('button', { name: 'Name' }).focus();
      await user.keyboard('{Enter}');
      expect(header).toHaveAttribute('aria-sort', 'ascending');
      expect(bodyRowTexts(container)).toEqual(['Ada', 'Grace', 'Linus']);

      await user.keyboard(' ');
      expect(header).toHaveAttribute('aria-sort', 'descending');
      expect(bodyRowTexts(container)).toEqual(['Linus', 'Grace', 'Ada']);
    });

    it('keeps a controlled sort until the parent commits the requested value', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const { container, rerender } = render(<Table data={users} columns={baseColumns} getRowId={getRowId} sorting={{ value: [], onChange }} />);

      await user.click(screen.getByRole('button', { name: 'Name' }));
      expect(onChange).toHaveBeenCalledTimes(1);
      // The parent has not committed the change → order and aria-sort are unchanged.
      expect(bodyRowTexts(container)).toEqual(['Ada', 'Linus', 'Grace']);
      expect(screen.getByRole('columnheader', { name: /Name/ })).toHaveAttribute('aria-sort', 'none');

      rerender(<Table data={users} columns={baseColumns} getRowId={getRowId} sorting={{ value: [{ id: 'name', desc: true }], onChange }} />);
      expect(bodyRowTexts(container)).toEqual(['Linus', 'Grace', 'Ada']);
      expect(screen.getByRole('columnheader', { name: /Name/ })).toHaveAttribute('aria-sort', 'descending');
    });

    it('seeds an uncontrolled sort from defaultValue and reports each committed change', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const { container } = render(<Table data={users} columns={baseColumns} getRowId={getRowId} sorting={{ defaultValue: [{ id: 'name', desc: true }], onChange }} />);

      expect(bodyRowTexts(container)).toEqual(['Linus', 'Grace', 'Ada']);
      expect(screen.getByRole('columnheader', { name: /Name/ })).toHaveAttribute('aria-sort', 'descending');

      // desc → removed (TanStack's asc → desc → none cycle).
      await user.click(screen.getByRole('button', { name: 'Name' }));
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenLastCalledWith([]);
      expect(bodyRowTexts(container)).toEqual(['Ada', 'Linus', 'Grace']);
      expect(screen.getByRole('columnheader', { name: /Name/ })).toHaveAttribute('aria-sort', 'none');
    });

    it('stacks sort columns on shift-click only when sorting.multi is enabled', async () => {
      const user = userEvent.setup();
      const columns: TableColumnDef<User>[] = [
        { id: 'name', header: 'Name', accessor: 'name', sortable: true },
        { id: 'role', header: 'Role', accessor: 'role', sortable: true },
      ];
      const multiChange = vi.fn();
      const { unmount } = render(<Table data={users} columns={columns} getRowId={getRowId} sorting={{ multi: true, onChange: multiChange }} />);

      await user.click(screen.getByRole('button', { name: 'Role' }));
      await user.keyboard('{Shift>}');
      await user.click(screen.getByRole('button', { name: 'Name' }));
      await user.keyboard('{/Shift}');
      expect(multiChange).toHaveBeenLastCalledWith([
        { id: 'role', desc: false },
        { id: 'name', desc: false },
      ]);
      unmount();

      const singleChange = vi.fn();
      render(<Table data={users} columns={columns} getRowId={getRowId} sorting={{ onChange: singleChange }} />);
      await user.click(screen.getByRole('button', { name: 'Role' }));
      await user.keyboard('{Shift>}');
      await user.click(screen.getByRole('button', { name: 'Name' }));
      await user.keyboard('{/Shift}');
      expect(singleChange).toHaveBeenLastCalledWith([{ id: 'name', desc: false }]);
    });
  });

  describe('selection', () => {
    it('selects a row and toggles all (multiple) with select-all in the header', async () => {
      const user = userEvent.setup();
      const { container } = render(<Table data={users} columns={baseColumns} getRowId={getRowId} selection={{ mode: 'multiple' }} />);

      const tbody = container.querySelector('tbody') as HTMLElement;
      const rowCheckboxes = within(tbody).getAllByRole('checkbox');
      expect(rowCheckboxes).toHaveLength(3);

      await user.click(rowCheckboxes[0]);
      expect(container.querySelectorAll('tbody tr[data-selected]')).toHaveLength(1);

      // Header select-all checkbox is the only checkbox in the thead.
      const selectAll = within(container.querySelector('thead') as HTMLElement).getByRole('checkbox');
      await user.click(selectAll);
      expect(container.querySelectorAll('tbody tr[data-selected]')).toHaveLength(3);
    });

    it('reflects controlled selection value', () => {
      const { container } = render(<Table data={users} columns={baseColumns} getRowId={getRowId} selection={{ mode: 'multiple', value: { '2': true }, onChange: vi.fn() }} />);
      const selected = container.querySelectorAll('tbody tr[data-selected]');
      expect(selected).toHaveLength(1);
      expect(within(selected[0] as HTMLElement).getByText('Linus')).toBeInTheDocument();
    });

    it('renders radios (not checkboxes) and caps to one row in single mode', async () => {
      const user = userEvent.setup();
      const { container } = render(<Table data={users} columns={baseColumns} getRowId={getRowId} selection={{ mode: 'single' }} />);

      const tbody = container.querySelector('tbody') as HTMLElement;
      const radios = within(tbody).getAllByRole('radio');
      expect(radios).toHaveLength(3);
      // Single mode has no select-all control in the header.
      expect(within(container.querySelector('thead') as HTMLElement).queryByRole('checkbox')).toBeNull();

      await user.click(radios[0]);
      expect(container.querySelectorAll('tbody tr[data-selected]')).toHaveLength(1);
      await user.click(radios[1]);
      expect(container.querySelectorAll('tbody tr[data-selected]')).toHaveLength(1);
    });

    it('reports RowSelectionState payloads keyed by getRowId for row and select-all changes', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const { container } = render(<Table data={users} columns={baseColumns} getRowId={getRowId} selection={{ mode: 'multiple', onChange }} />);

      const selectAll = screen.getByRole('checkbox', { name: 'Select all rows' });
      const rowCheckboxes = screen.getAllByRole('checkbox', { name: 'Select row' });
      expect(rowCheckboxes).toHaveLength(3);
      expect(selectAll).not.toBeChecked();

      await user.click(rowCheckboxes[1]);
      expect(onChange).toHaveBeenLastCalledWith({ '2': true });
      expect(selectAll).toBePartiallyChecked();

      await user.click(selectAll);
      expect(onChange).toHaveBeenLastCalledWith({ '1': true, '2': true, '3': true });
      expect(selectAll).toBeChecked();

      await user.click(selectAll);
      expect(onChange).toHaveBeenLastCalledWith({});
      expect(container.querySelectorAll('tbody tr[data-selected]')).toHaveLength(0);
      expect(onChange).toHaveBeenCalledTimes(3);
    });

    it('emits data-selection-mode + the canonical class on header and body selection cells', () => {
      const { container, unmount } = render(<Table data={users} columns={baseColumns} getRowId={getRowId} selection={{ mode: 'multiple' }} />);
      const multipleCells = container.querySelectorAll('[data-slot="selection-cell"]');
      expect(multipleCells).toHaveLength(4); // 1 header + 3 body
      for (const cell of multipleCells) {
        expect(cell).toHaveClass('tk-table-selection-cell');
        expect(cell).toHaveAttribute('data-selection-mode', 'multiple');
      }
      expect(multipleCells[0].tagName).toBe('TH');
      unmount();

      const single = render(<Table data={users} columns={baseColumns} getRowId={getRowId} />);
      expect(single.container.querySelector('[data-slot="selection-cell"]')).toBeNull();
      single.unmount();

      const { container: singleContainer } = render(<Table data={users} columns={baseColumns} getRowId={getRowId} selection={{ mode: 'single' }} />);
      for (const cell of singleContainer.querySelectorAll('[data-slot="selection-cell"]')) expect(cell).toHaveAttribute('data-selection-mode', 'single');
    });

    it('keeps controlled selection until the parent commits it', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const { container, rerender } = render(<Table data={users} columns={baseColumns} getRowId={getRowId} selection={{ mode: 'multiple', value: {}, onChange }} />);

      await user.click(screen.getAllByRole('checkbox', { name: 'Select row' })[0]);
      expect(onChange).toHaveBeenCalledWith({ '1': true });
      expect(container.querySelectorAll('tbody tr[data-selected]')).toHaveLength(0);
      expect(screen.getAllByRole('checkbox', { name: 'Select row' })[0]).not.toBeChecked();

      rerender(<Table data={users} columns={baseColumns} getRowId={getRowId} selection={{ mode: 'multiple', value: { '1': true }, onChange }} />);
      expect(container.querySelectorAll('tbody tr[data-selected]')).toHaveLength(1);
      expect(screen.getAllByRole('checkbox', { name: 'Select row' })[0]).toBeChecked();
    });

    it('seeds uncontrolled selection from defaultValue and replaces the row in single mode', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const { container } = render(<Table data={users} columns={baseColumns} getRowId={getRowId} selection={{ mode: 'single', defaultValue: { '3': true }, onChange }} />);

      const selected = container.querySelectorAll('tbody tr[data-selected]');
      expect(selected).toHaveLength(1);
      expect(within(selected[0] as HTMLElement).getByText('Grace')).toBeInTheDocument();

      await user.click(within(container.querySelector('tbody') as HTMLElement).getAllByRole('radio')[0]);
      expect(onChange).toHaveBeenLastCalledWith({ '1': true });
      const nowSelected = container.querySelectorAll('tbody tr[data-selected]');
      expect(nowSelected).toHaveLength(1);
      expect(within(nowSelected[0] as HTMLElement).getByText('Ada')).toBeInTheDocument();
    });

    it('scopes select-all to the rows on the current page', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const { container } = render(<Table data={manyUsers} columns={nameColumns} getRowId={getRowId} selection={{ mode: 'multiple', onChange }} pagination={{ pageSize: 5 }} />);

      await user.click(screen.getByRole('checkbox', { name: 'Select all rows' }));
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenLastCalledWith({ '1': true, '2': true, '3': true, '4': true, '5': true });
      expect(container.querySelectorAll('tbody tr[data-selected]')).toHaveLength(5);
      expect(screen.getByRole('checkbox', { name: 'Select all rows' })).toBeChecked();

      // The next page's rows were not part of the select-all.
      await user.click(screen.getByRole('button', { name: 'Next page' }));
      expect(container.querySelectorAll('tbody tr[data-selected]')).toHaveLength(0);
      expect(screen.getByRole('checkbox', { name: 'Select all rows' })).not.toBeChecked();
      expect(screen.getByRole('checkbox', { name: 'Select all rows' })).not.toBePartiallyChecked();
    });

    it('toggles a row checkbox from the keyboard with Space', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const { container } = render(<Table data={users} columns={baseColumns} getRowId={getRowId} selection={{ mode: 'multiple', onChange }} />);
      const [firstRowCheckbox] = screen.getAllByRole('checkbox', { name: 'Select row' });

      firstRowCheckbox.focus();
      await user.keyboard(' ');
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenLastCalledWith({ '1': true });
      expect(firstRowCheckbox).toBeChecked();
      expect(container.querySelector('tbody tr[data-selected]')).toHaveTextContent('Ada');

      await user.keyboard(' ');
      expect(onChange).toHaveBeenLastCalledWith({});
      expect(container.querySelectorAll('tbody tr[data-selected]')).toHaveLength(0);
    });
  });

  describe('expansion', () => {
    it('renders disclosure content when a row is expanded', async () => {
      const user = userEvent.setup();
      render(<Table data={users} columns={baseColumns} getRowId={getRowId} expansion={{ render: row => <span>Detail for {row.name}</span> }} />);

      expect(screen.queryByText('Detail for Ada')).not.toBeInTheDocument();
      await user.click(screen.getAllByRole('button', { name: 'Expand row' })[0]);
      expect(screen.getByText('Detail for Ada')).toBeInTheDocument();
    });

    it('reveals flattened sub-rows in tree mode (getSubRows) and suppresses the detail panel', async () => {
      const user = userEvent.setup();
      interface TreeUser extends User {
        reports?: TreeUser[];
      }
      const tree: TreeUser[] = [
        { id: '1', name: 'Ada', role: 'admin', age: 42, profile: { city: 'London' }, reports: [{ id: '1a', name: 'Junior', role: 'user', age: 24, profile: { city: 'Leeds' } }] },
      ];
      const treeColumns: TableColumnDef<TreeUser>[] = [{ id: 'name', header: 'Name', accessor: 'name' }];

      const { container } = render(
        // `expansion.render` supplied alongside `getSubRows` must NOT double-render:
        // tree mode wins, so the detail panel is suppressed.
        <Table
          data={tree}
          columns={treeColumns}
          getRowId={(row: TreeUser) => row.id}
          getSubRows={row => row.reports}
          expansion={{ render: () => <span>SHOULD NOT RENDER</span> }}
        />,
      );

      expect(screen.queryByText('Junior')).not.toBeInTheDocument();
      expect(container.querySelectorAll('tbody tr')).toHaveLength(1);
      await user.click(screen.getAllByRole('button', { name: 'Expand row' })[0]);
      // Sub-row is now a real body row (2 rows: parent + flattened child).
      expect(screen.getByText('Junior')).toBeInTheDocument();
      expect(container.querySelectorAll('tbody tr')).toHaveLength(2);
      // Detail panel suppressed.
      expect(screen.queryByText('SHOULD NOT RENDER')).not.toBeInTheDocument();
      expect(container.querySelector('.tk-table-expanded-row')).not.toBeInTheDocument();
    });

    it('toggles the disclosure button state, reports ExpandedState payloads and collapses again', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const { container } = render(<Table data={users} columns={baseColumns} getRowId={getRowId} expansion={{ render: row => <span>Detail for {row.name}</span>, onChange }} />);

      const toggle = screen.getAllByRole('button', { name: 'Expand row' })[0];
      expect(toggle).toHaveClass('tk-table-expand-button');
      expect(toggle).toHaveAttribute('data-slot', 'expand-button');
      expect(toggle).toHaveAttribute('aria-expanded', 'false');
      expect(toggle.closest('td')).toHaveClass('tk-table-expand-cell');
      expect(container.querySelector('th[data-slot="expand-cell"]')).toBeInTheDocument();

      await user.click(toggle);
      expect(onChange).toHaveBeenLastCalledWith({ '1': true });
      expect(toggle).toHaveAttribute('aria-expanded', 'true');
      expect(toggle).toHaveAccessibleName('Collapse row');
      const detailRow = container.querySelector('tr[data-slot="expanded-row"]') as HTMLElement;
      expect(detailRow).toHaveClass('tk-table-expanded-row');
      expect(detailRow).toHaveTextContent('Detail for Ada');
      // Spans the 4 data columns + the expand utility column.
      expect(detailRow.querySelector('td')).toHaveAttribute('colspan', '5');

      await user.click(screen.getByRole('button', { name: 'Collapse row' }));
      expect(onChange).toHaveBeenLastCalledWith({});
      expect(screen.queryByText('Detail for Ada')).not.toBeInTheDocument();
      expect(onChange).toHaveBeenCalledTimes(2);
    });

    it('keeps controlled expansion until the parent commits it', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const ui = (value: Record<string, boolean>) => (
        <Table data={users} columns={baseColumns} getRowId={getRowId} expansion={{ value, onChange, render: row => <span>Detail for {row.name}</span> }} />
      );
      const { rerender } = render(ui({}));

      await user.click(screen.getAllByRole('button', { name: 'Expand row' })[1]);
      expect(onChange).toHaveBeenCalledWith({ '2': true });
      expect(screen.queryByText('Detail for Linus')).not.toBeInTheDocument();

      rerender(ui({ '2': true }));
      expect(screen.getByText('Detail for Linus')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Collapse row' })).toHaveAttribute('aria-expanded', 'true');
    });

    it('shows the tree toggle only on rows with sub-rows and expands everything from defaultValue: true', () => {
      interface TreeUser extends User {
        reports?: TreeUser[];
      }
      const tree: TreeUser[] = [
        { id: '1', name: 'Ada', role: 'admin', age: 42, profile: { city: 'London' }, reports: [{ id: '1a', name: 'Junior', role: 'user', age: 24, profile: { city: 'Leeds' } }] },
        { id: '2', name: 'Linus', role: 'user', age: 35, profile: { city: 'Helsinki' } },
      ];
      const columns: TableColumnDef<TreeUser>[] = [{ id: 'name', header: 'Name', accessor: 'name', cell: ({ row }) => <span data-depth={row.depth}>{row.original.name}</span> }];
      const { container } = render(<Table data={tree} columns={columns} getRowId={(row: TreeUser) => row.id} getSubRows={row => row.reports} expansion={{ defaultValue: true }} />);

      // Sub-rows are flattened into body rows directly beneath their parent.
      expect(Array.from(container.querySelectorAll('tbody td[data-slot="cell"]')).map(cell => cell.textContent)).toEqual(['Ada', 'Junior', 'Linus']);
      // Only Ada has children → exactly one toggle, already expanded.
      const toggles = screen.getAllByRole('button', { name: 'Collapse row' });
      expect(toggles).toHaveLength(1);
      expect(screen.queryByRole('button', { name: 'Expand row' })).toBeNull();
      expect(screen.getByText('Junior')).toHaveAttribute('data-depth', '1');
    });
  });

  describe('loading', () => {
    it('marks the root busy and suppresses the empty copy while loading', () => {
      const { container } = render(<Table data={[]} columns={baseColumns} getRowId={getRowId} loading emptyState="No data yet" />);
      expect(container.querySelector('[data-slot="root"]')).toHaveAttribute('data-loading', '');
      expect(container.querySelector('[data-slot="loading"]')).toBeInTheDocument();
      expect(screen.queryByText('No data yet')).not.toBeInTheDocument();
    });

    it('keeps rows visible, marks the table aria-busy and announces a status spinner only while loading', () => {
      const { container, rerender } = render(<Table data={users} columns={baseColumns} getRowId={getRowId} loading />);
      const table = screen.getByRole('table');
      const overlay = container.querySelector('[data-slot="loading"]') as HTMLElement;

      expect(table).toHaveAttribute('aria-busy', 'true');
      expect(overlay).toHaveClass('tk-table-loading');
      expect(within(overlay).getByRole('status', { name: 'Loading' })).toBeInTheDocument();
      expect(bodyRowTexts(container)).toEqual(['Ada', 'Linus', 'Grace']);

      rerender(<Table data={users} columns={baseColumns} getRowId={getRowId} loading={false} />);
      expect(table).not.toHaveAttribute('aria-busy');
      expect(container.querySelector('[data-slot="root"]')).not.toHaveAttribute('data-loading');
      expect(container.querySelector('[data-slot="loading"]')).toBeNull();
      expect(screen.queryByRole('status')).toBeNull();
    });
  });

  describe('context boundary', () => {
    it('throws a labeled error when an internal part renders outside Table', () => {
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
      expect(() => render(<TableBody />)).toThrow(/Table\.Body must be used within Table/);
      spy.mockRestore();
    });
  });

  describe('accessibility', () => {
    it('has no axe violations for a sortable, selectable table', async () => {
      const { container } = render(<Table data={users} columns={baseColumns} getRowId={getRowId} sorting={{}} selection={{ mode: 'multiple' }} />);
      expect(await axe(container)).toHaveNoViolations();
    });

    it('has no axe violations for a filterable, paginated table while loading', async () => {
      const columns: TableColumnDef<User>[] = [
        { id: 'name', header: 'Name', accessor: 'name', sortable: true, filter: 'text' },
        { id: 'role', header: 'Role', accessor: 'role' },
      ];
      const { container } = render(<Table data={manyUsers} columns={columns} getRowId={getRowId} pagination={{ pageSize: 5 }} loading />);

      expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Filter Name' })).toBeInTheDocument();
      expect(await axe(container)).toHaveNoViolations();
    });

    it.each([
      ['text', { type: 'text' as const }],
      ['select', { type: 'select' as const, options: [{ label: 'Admin', value: 'admin' }] }],
      ['radio', { type: 'radio' as const, options: [{ label: 'Admin', value: 'admin' }] }],
      ['checkbox', { type: 'checkbox' as const, options: [{ label: 'Admin', value: 'admin' }] }],
    ])('has no axe violations in an open %s filter panel', async (_type, filter) => {
      const user = userEvent.setup();
      const columns: TableColumnDef<User>[] = [{ id: 'role', header: 'Role', accessor: 'role', filter }];
      render(<Table data={users} columns={columns} getRowId={getRowId} />);

      await user.click(screen.getByRole('button', { name: 'Filter Role' }));
      const panel = document.querySelector('[data-slot="filter-panel"]') as HTMLElement;
      expect(panel).toBeInTheDocument();
      expect(await axe(panel)).toHaveNoViolations();
    });

    it('names every single-selection radio and passes axe', async () => {
      const { container } = render(<Table data={users} columns={baseColumns} getRowId={getRowId} selection={{ mode: 'single' }} />);

      expect(within(container.querySelector('tbody') as HTMLElement).getAllByRole('radio', { name: 'Select row' })).toHaveLength(3);
      expect(await axe(container)).toHaveNoViolations();
    });

    it('has no axe violations for an expandable table', async () => {
      const { container } = render(<Table data={users} columns={baseColumns} getRowId={getRowId} expansion={{ render: row => <span>Detail for {row.name}</span> }} />);

      expect(await axe(container)).toHaveNoViolations();
    });

    it('exposes the go-to-page submit button by name and passes axe on a paginated table', async () => {
      const { container } = render(<Table data={manyUsers} columns={baseColumns} getRowId={getRowId} pagination={{ pageSize: 5 }} />);

      expect(screen.getByRole('button', { name: 'Go' })).not.toHaveAttribute('aria-hidden');
      expect(await axe(container)).toHaveNoViolations();
    });
  });
});
