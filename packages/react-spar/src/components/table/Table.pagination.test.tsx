import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProvider as render, screen, within } from '../../test-utils';
import { Table } from './Table';
import type { TableColumnDef } from './types';
import { type User, setupTableTestEnv, users, baseColumns, getRowId, manyUsers, nameColumns, bodyRowTexts, goToPageButton } from './Table.test-helpers';

setupTableTestEnv();

describe('Table (props-first)', () => {
  describe('pagination', () => {
    it('paginates client-side and gates the navigation buttons', async () => {
      const user = userEvent.setup();
      const { container } = render(<Table data={users} columns={baseColumns} getRowId={getRowId} pagination={{ pageSize: 2 }} />);

      expect(bodyRowTexts(container)).toEqual(['Ada', 'Linus']);
      expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
      expect(container.querySelector('.tk-table-pagination-info')).toHaveTextContent('Page 1 of 2');
      expect(within(container.querySelector('.tk-table-pagination-nav') as HTMLElement).getAllByRole('button')).toHaveLength(6);
      expect(screen.getByRole('button', { name: 'Page 1, current page' })).toHaveAttribute('aria-current', 'page');
      expect(container.querySelector('.tk-table-pagination-size .tk-select')).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Next page' }));
      expect(bodyRowTexts(container)).toEqual(['Grace']);
      expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
      expect(screen.getByRole('button', { name: 'Previous page' })).toBeEnabled();
      expect(screen.getByRole('button', { name: 'Page 2, current page' })).toHaveAttribute('aria-current', 'page');

      const pageInput = screen.getByRole('spinbutton', { name: 'Go to page' });
      await user.type(pageInput, '1{enter}');
      expect(bodyRowTexts(container)).toEqual(['Ada', 'Linus']);
      expect(screen.getByRole('button', { name: 'Page 1, current page' })).toHaveAttribute('aria-current', 'page');
    });

    it('includes the active pageSize in the size Select even when it is outside pageSizeOptions', async () => {
      const user = userEvent.setup();
      const { container } = render(<Table data={users} columns={baseColumns} getRowId={getRowId} pagination={{ pageSize: 3, pageSizeOptions: [10, 25, 50] }} />);

      // pageSize 3 is not one of the options — it must still be a selectable item.
      const sizeSelect = container.querySelector('.tk-table-pagination-size .tk-select-trigger') as HTMLElement;
      await user.click(sizeSelect);
      expect(screen.getByRole('option', { name: '3' })).toBeInTheDocument();
      // Folded in and kept in ascending order.
      expect(screen.getAllByRole('option').map(option => option.textContent)).toEqual(['3', '10', '25', '50']);
    });

    it('condenses large page ranges around the current page', () => {
      const { container } = render(
        <Table data={users} columns={baseColumns} getRowId={getRowId} manual pagination={{ pageSize: 10, pageIndex: 5, rowCount: 100 }} onDataRequest={vi.fn()} />,
      );
      const actions = container.querySelector('.tk-table-pagination-nav') as HTMLElement;

      expect(within(actions).getByRole('button', { name: 'Go to page 1' })).toBeInTheDocument();
      expect(within(actions).getByRole('button', { name: 'Page 6, current page' })).toHaveAttribute('aria-current', 'page');
      expect(within(actions).getByRole('button', { name: 'Go to page 10' })).toBeInTheDocument();
      expect(actions.querySelectorAll(':scope > span')).toHaveLength(2);
      // First, one neighbour either side of the current page, then last — nothing else.
      expect(
        within(actions)
          .getAllByRole('button')
          .map(button => button.getAttribute('aria-label'))
          .filter(label => /page \d+/i.test(label ?? '')),
      ).toEqual(['Go to page 1', 'Go to page 5', 'Page 6, current page', 'Go to page 7', 'Go to page 10']);
    });

    it('condenses toward the edges when the current page is near the start or the end', () => {
      const ui = (pageIndex: number) => (
        <Table data={users} columns={baseColumns} getRowId={getRowId} manual pagination={{ pageSize: 10, pageIndex, rowCount: 100 }} onDataRequest={vi.fn()} />
      );
      const { container, rerender } = render(ui(8));
      const nav = container.querySelector('[data-slot="pagination-nav"]') as HTMLElement;
      const pageLabels = () =>
        within(nav)
          .getAllByRole('button')
          .map(button => button.getAttribute('aria-label'))
          .filter(label => /page \d+/i.test(label ?? ''));

      expect(pageLabels()).toEqual(['Go to page 1', 'Go to page 6', 'Go to page 7', 'Go to page 8', 'Page 9, current page', 'Go to page 10']);
      expect(nav.querySelectorAll(':scope > span[aria-hidden="true"]')).toHaveLength(1);

      rerender(ui(0));
      expect(pageLabels()).toEqual(['Page 1, current page', 'Go to page 2', 'Go to page 3', 'Go to page 4', 'Go to page 5', 'Go to page 10']);
      expect(nav.querySelectorAll(':scope > span[aria-hidden="true"]')).toHaveLength(1);
    });

    it('navigates with First / Previous / Last / numbered buttons and reports PaginationState payloads', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const { container } = render(<Table data={manyUsers} columns={nameColumns} getRowId={getRowId} pagination={{ pageSize: 5, onChange }} />);
      const info = container.querySelector('[data-slot="pagination-info"]') as HTMLElement;
      const region = screen.getByRole('navigation', { name: 'Pagination' });

      expect(region).toHaveClass('tk-table-pagination');
      expect(within(info).getByText('Page 1 of 3')).toBeInTheDocument();
      expect(within(info).getByText('Items 1-5 of 12')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'First page' })).toBeDisabled();

      await user.click(screen.getByRole('button', { name: 'Last page' }));
      expect(onChange).toHaveBeenLastCalledWith({ pageIndex: 2, pageSize: 5 });
      expect(bodyRowTexts(container)).toEqual(['User 11', 'User 12']);
      expect(within(info).getByText('Items 11-12 of 12')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Last page' })).toBeDisabled();
      expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();

      await user.click(screen.getByRole('button', { name: 'Previous page' }));
      expect(onChange).toHaveBeenLastCalledWith({ pageIndex: 1, pageSize: 5 });
      expect(within(info).getByText('Page 2 of 3')).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'First page' }));
      expect(onChange).toHaveBeenLastCalledWith({ pageIndex: 0, pageSize: 5 });
      expect(bodyRowTexts(container)).toEqual(['User 1', 'User 2', 'User 3', 'User 4', 'User 5']);

      await user.click(screen.getByRole('button', { name: 'Go to page 3' }));
      expect(onChange).toHaveBeenLastCalledWith({ pageIndex: 2, pageSize: 5 });
      expect(screen.getByRole('button', { name: 'Page 3, current page' })).toHaveAttribute('aria-current', 'page');
      expect(onChange).toHaveBeenCalledTimes(4);
    });

    it('enables pagination with defaults for `pagination: true` and resizes pages from the Rows per page Select', async () => {
      const user = userEvent.setup();
      const { container } = render(<Table data={manyUsers} columns={nameColumns} getRowId={getRowId} pagination />);
      const info = container.querySelector('[data-slot="pagination-info"]') as HTMLElement;

      expect(container.querySelectorAll('tbody tr')).toHaveLength(10);
      expect(within(info).getByText('Page 1 of 2')).toBeInTheDocument();

      const sizeTrigger = screen.getByRole('combobox', { name: 'Rows per page' });
      expect(sizeTrigger).toHaveTextContent('10');
      await user.click(sizeTrigger);
      expect(screen.getAllByRole('option').map(option => option.textContent)).toEqual(['10', '25', '50', '100']);

      await user.click(screen.getByRole('option', { name: '25' }));
      expect(container.querySelectorAll('tbody tr')).toHaveLength(12);
      expect(within(info).getByText('Page 1 of 1')).toBeInTheDocument();
      expect(screen.getByRole('combobox', { name: 'Rows per page' })).toHaveTextContent('25');
    });

    it('jumps via the Go to page field, clamping out-of-range input and ignoring an empty submit', async () => {
      const user = userEvent.setup();
      const { container } = render(<Table data={manyUsers} columns={nameColumns} getRowId={getRowId} pagination={{ pageSize: 5 }} />);
      const info = container.querySelector('[data-slot="pagination-info"]') as HTMLElement;
      const input = screen.getByRole('spinbutton', { name: 'Go to page' });

      expect(input).toHaveAttribute('max', '3');
      expect(input).toHaveAttribute('placeholder', '1');

      await user.click(input);
      await user.keyboard('{Enter}');
      expect(within(info).getByText('Page 1 of 3')).toBeInTheDocument();

      await user.type(input, '99');
      await user.click(goToPageButton(container));
      expect(within(info).getByText('Page 3 of 3')).toBeInTheDocument();
      expect(input).toHaveValue(null); // cleared after a jump

      await user.type(input, '0{enter}');
      expect(within(info).getByText('Page 1 of 3')).toBeInTheDocument();
    });

    it('reports "0 items" and disables forward navigation + the page jump when there are no rows', () => {
      const { container } = render(<Table data={[]} columns={nameColumns} getRowId={getRowId} pagination />);
      const info = container.querySelector('[data-slot="pagination-info"]') as HTMLElement;
      const nav = container.querySelector('[data-slot="pagination-nav"]') as HTMLElement;

      expect(within(info).getByText('Page 1')).toBeInTheDocument();
      expect(within(info).getByText('0 items')).toBeInTheDocument();
      // No numbered page buttons — only First / Previous / Next / Last, all disabled.
      const buttons = within(nav).getAllByRole('button');
      expect(buttons).toHaveLength(4);
      for (const button of buttons) expect(button).toBeDisabled();
      expect(screen.getByRole('spinbutton', { name: 'Go to page' })).toBeDisabled();
      expect(goToPageButton(container)).toBeDisabled();
    });

    it('follows changed pageIndex / pageSize props in client mode without resetting user navigation on unrelated re-renders', async () => {
      const user = userEvent.setup();
      const ui = (pagination: { pageIndex: number; pageSize: number }, striped = false) => (
        <Table data={manyUsers} columns={nameColumns} getRowId={getRowId} pagination={pagination} striped={striped} />
      );
      const { container, rerender } = render(ui({ pageIndex: 0, pageSize: 5 }));
      const info = container.querySelector('[data-slot="pagination-info"]') as HTMLElement;

      rerender(ui({ pageIndex: 2, pageSize: 5 }));
      expect(bodyRowTexts(container)).toEqual(['User 11', 'User 12']);
      expect(within(info).getByText('Page 3 of 3')).toBeInTheDocument();

      rerender(ui({ pageIndex: 2, pageSize: 4 }));
      expect(container.querySelectorAll('tbody tr')).toHaveLength(4);
      expect(screen.getByRole('combobox', { name: 'Rows per page' })).toHaveTextContent('4');

      await user.click(screen.getByRole('button', { name: 'First page' }));
      expect(within(info).getByText('Page 1 of 3')).toBeInTheDocument();
      // Same pagination props + an unrelated prop change must not snap back to pageIndex 2.
      rerender(ui({ pageIndex: 2, pageSize: 4 }, true));
      expect(within(info).getByText('Page 1 of 3')).toBeInTheDocument();
      expect(bodyRowTexts(container)).toEqual(['User 1', 'User 2', 'User 3', 'User 4']);
    });

    it('reports a Rows per page change through pagination.onChange with the recomputed page', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const { container } = render(<Table data={manyUsers} columns={nameColumns} getRowId={getRowId} pagination={{ pageSize: 5, onChange }} />);
      const info = container.querySelector('[data-slot="pagination-info"]') as HTMLElement;

      await user.click(screen.getByRole('button', { name: 'Next page' }));
      expect(onChange).toHaveBeenLastCalledWith({ pageIndex: 1, pageSize: 5 });

      await user.click(screen.getByRole('combobox', { name: 'Rows per page' }));
      await user.click(screen.getByRole('option', { name: '25' }));
      expect(onChange).toHaveBeenCalledTimes(2);
      expect(onChange).toHaveBeenLastCalledWith({ pageIndex: 0, pageSize: 25 });
      expect(container.querySelectorAll('tbody tr')).toHaveLength(12);
      expect(within(info).getByText('Items 1-12 of 12')).toBeInTheDocument();
    });
  });

  describe('server (manual) mode', () => {
    it('emits a bundled onDataRequest derived from the state slices', () => {
      const onDataRequest = vi.fn();
      render(<Table data={users} columns={baseColumns} getRowId={getRowId} manual pagination={{ pageSize: 10, rowCount: 50 }} onDataRequest={onDataRequest} />);

      expect(onDataRequest).toHaveBeenCalledTimes(1);
      expect(onDataRequest).toHaveBeenCalledWith(expect.objectContaining({ pagination: expect.objectContaining({ pageSize: 10 }), sorting: [], filters: [] }));
    });

    it('does NOT re-fire onDataRequest when an inline callback changes identity on re-render', () => {
      const fetchSpy = vi.fn();
      const { rerender } = render(
        <Table data={users} columns={baseColumns} getRowId={getRowId} manual pagination={{ pageSize: 10, rowCount: 50 }} onDataRequest={() => fetchSpy()} />,
      );
      expect(fetchSpy).toHaveBeenCalledTimes(1);

      // A fresh inline callback (new identity) with unchanged state must not re-fetch.
      rerender(<Table data={users} columns={baseColumns} getRowId={getRowId} manual pagination={{ pageSize: 10, rowCount: 50 }} onDataRequest={() => fetchSpy()} />);
      expect(fetchSpy).toHaveBeenCalledTimes(1);
    });

    it('does NOT re-fire onDataRequest when a controlled sorting array changes identity but not value', () => {
      const fetchSpy = vi.fn();
      const props = (sorting: { id: string; desc: boolean }[]) => (
        <Table
          data={users}
          columns={baseColumns}
          getRowId={getRowId}
          manual
          sorting={{ value: sorting }}
          pagination={{ pageSize: 10, rowCount: 50 }}
          onDataRequest={() => fetchSpy()}
        />
      );
      // Fresh array identity, same value — the serialized request key keeps the
      // effect from self-sustaining a refetch loop.
      const { rerender } = render(props([{ id: 'name', desc: false }]));
      expect(fetchSpy).toHaveBeenCalledTimes(1);
      rerender(props([{ id: 'name', desc: false }]));
      expect(fetchSpy).toHaveBeenCalledTimes(1);
    });

    it('resets pageIndex to 0 when sorting changes mid-pagination (server mode)', async () => {
      const user = userEvent.setup();
      const onPaginationChange = vi.fn();
      render(
        <Table
          data={users}
          columns={baseColumns}
          getRowId={getRowId}
          manual
          pagination={{ pageSize: 10, pageIndex: 3, rowCount: 100, onChange: onPaginationChange }}
          onDataRequest={vi.fn()}
        />,
      );

      // Toggling a sortable header from page 3 must snap pagination back to page 0
      // so the next fetch isn't for an out-of-range page.
      await user.click(screen.getByRole('button', { name: 'Name' }));
      expect(onPaginationChange).toHaveBeenCalledWith(expect.objectContaining({ pageIndex: 0 }));
    });

    it('keeps server pagination controlled and requests a page only once the parent commits it', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const onDataRequest = vi.fn();
      const ui = (pageIndex: number) => (
        <Table data={users} columns={baseColumns} getRowId={getRowId} manual pagination={{ pageSize: 10, pageIndex, rowCount: 30, onChange }} onDataRequest={onDataRequest} />
      );
      const { container, rerender } = render(ui(0));
      const info = container.querySelector('[data-slot="pagination-info"]') as HTMLElement;

      expect(within(info).getByText('Page 1 of 3')).toBeInTheDocument();
      expect(within(info).getByText('Items 1-10 of 30')).toBeInTheDocument();
      expect(onDataRequest).toHaveBeenCalledTimes(1);

      await user.click(screen.getByRole('button', { name: 'Next page' }));
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenLastCalledWith({ pageIndex: 1, pageSize: 10 });
      // Not committed yet → the page and the request stay put.
      expect(within(info).getByText('Page 1 of 3')).toBeInTheDocument();
      expect(onDataRequest).toHaveBeenCalledTimes(1);

      rerender(ui(1));
      expect(within(info).getByText('Page 2 of 3')).toBeInTheDocument();
      expect(within(info).getByText('Items 11-20 of 30')).toBeInTheDocument();
      expect(onDataRequest).toHaveBeenCalledTimes(2);
      expect(onDataRequest).toHaveBeenLastCalledWith({ pagination: { pageIndex: 1, pageSize: 10 }, sorting: [], filters: [] });
      // The supplied server page is rendered as-is — no client-side slicing.
      expect(bodyRowTexts(container)).toEqual(['Ada', 'Linus', 'Grace']);
    });

    it('bundles sort and filter state into onDataRequest without sorting or filtering the loaded rows in memory', async () => {
      const user = userEvent.setup();
      const onDataRequest = vi.fn();
      const columns: TableColumnDef<User>[] = [
        { id: 'name', header: 'Name', accessor: 'name', sortable: true },
        { id: 'role', header: 'Role', accessor: 'role', filter: 'text' },
      ];
      const { container } = render(
        <Table
          data={users}
          columns={columns}
          getRowId={getRowId}
          manual
          filtering={{ defaultValue: [{ id: 'role', value: 'admin' }] }}
          pagination={{ pageSize: 10, rowCount: 3 }}
          onDataRequest={onDataRequest}
        />,
      );

      expect(onDataRequest).toHaveBeenLastCalledWith({ pagination: { pageIndex: 0, pageSize: 10 }, sorting: [], filters: [{ id: 'role', value: 'admin' }] });
      expect(bodyRowTexts(container)).toEqual(['Ada', 'Linus', 'Grace']);
      expect(screen.getByRole('button', { name: 'Filter Role' })).toHaveAttribute('data-active', '');

      await user.click(screen.getByRole('button', { name: 'Name' }));
      expect(screen.getByRole('columnheader', { name: /Name/ })).toHaveAttribute('aria-sort', 'ascending');
      expect(onDataRequest).toHaveBeenCalledTimes(2);
      expect(onDataRequest).toHaveBeenLastCalledWith({
        pagination: { pageIndex: 0, pageSize: 10 },
        sorting: [{ id: 'name', desc: false }],
        filters: [{ id: 'role', value: 'admin' }],
      });
      expect(bodyRowTexts(container)).toEqual(['Ada', 'Linus', 'Grace']);
    });

    it('resets pageIndex to 0 when a filter changes mid-pagination (server mode)', async () => {
      const user = userEvent.setup();
      const onPaginationChange = vi.fn();
      const onDataRequest = vi.fn();
      const columns: TableColumnDef<User>[] = [{ id: 'name', header: 'Name', accessor: 'name', filter: 'text' }];
      const { container } = render(
        <Table
          data={users}
          columns={columns}
          getRowId={getRowId}
          manual
          pagination={{ pageSize: 10, pageIndex: 3, rowCount: 100, onChange: onPaginationChange }}
          onDataRequest={onDataRequest}
        />,
      );

      await user.click(screen.getByRole('button', { name: 'Filter Name' }));
      await user.type(await screen.findByRole('searchbox'), 'A');

      expect(onPaginationChange).toHaveBeenCalledTimes(1);
      expect(onPaginationChange).toHaveBeenCalledWith({ pageIndex: 0, pageSize: 10 });
      expect(onDataRequest).toHaveBeenLastCalledWith(expect.objectContaining({ filters: [{ id: 'name', value: 'A' }] }));
      expect(bodyRowTexts(container)).toEqual(['Ada', 'Linus', 'Grace']);
    });

    it('issues exactly one request with page 0 and the new sort when the parent commits the page reset', async () => {
      const user = userEvent.setup();
      const onDataRequest = vi.fn();
      const ServerTable = () => {
        const [pageIndex, setPageIndex] = useState(3);
        return (
          <Table
            data={users}
            columns={baseColumns}
            getRowId={getRowId}
            manual
            pagination={{ pageSize: 10, pageIndex, rowCount: 100, onChange: next => setPageIndex(next.pageIndex) }}
            onDataRequest={onDataRequest}
          />
        );
      };
      const { container } = render(<ServerTable />);
      const info = container.querySelector('[data-slot="pagination-info"]') as HTMLElement;

      expect(onDataRequest).toHaveBeenCalledTimes(1);
      expect(onDataRequest).toHaveBeenLastCalledWith({ pagination: { pageIndex: 3, pageSize: 10 }, sorting: [], filters: [] });
      expect(within(info).getByText('Page 4 of 10')).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Name' }));
      // No intermediate request for the stale (out-of-range) page with the new sort.
      expect(onDataRequest).toHaveBeenCalledTimes(2);
      expect(onDataRequest).toHaveBeenLastCalledWith({ pagination: { pageIndex: 0, pageSize: 10 }, sorting: [{ id: 'name', desc: false }], filters: [] });
      expect(within(info).getByText('Page 1 of 10')).toBeInTheDocument();
    });
  });
});
