import type { Table as TanStackTable } from '@tanstack/react-table';
import { fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { ClassNamesMap, SlotPropsMap } from '../../core';
import { TakeoffSparProvider } from '../../provider';
import { render as renderPlain, renderWithProvider as render, screen } from '../../test-utils';
import { Table } from './Table';
import { getExportRows } from './columns';
import type { TableColumnDef, TableSlot } from './types';
import { type User, setupTableTestEnv, users, baseColumns, getRowId, manyUsers, bodyRowTexts } from './Table.test-helpers';

setupTableTestEnv();

describe('Table (props-first)', () => {
  describe('export + instance ref', () => {
    it('exposes the instance via tableRef and projects export rows', () => {
      const ref: { current: TanStackTable<User> | null } = { current: null };
      render(<Table data={users} columns={baseColumns} getRowId={getRowId} tableRef={ref} />);

      expect(ref.current).not.toBeNull();
      const rows = getExportRows(ref.current);
      expect(rows).toHaveLength(3);
      expect(rows[0]).toEqual({ name: 'Ada', role: 'admin', city: 'London', age: 42 });
    });

    it('exports every filtered + sorted row across pages, skips display-only columns and tolerates a missing instance', () => {
      const ref: { current: TanStackTable<User> | null } = { current: null };
      const columns: TableColumnDef<User>[] = [
        { id: 'name', header: 'Name', accessor: 'name', sortable: true },
        { id: 'role', header: 'Role', accessor: 'role', filter: 'text' },
        { id: 'actions', header: 'Actions', cell: () => <button type="button">Edit</button> },
      ];
      const { container } = render(
        <Table
          data={users}
          columns={columns}
          getRowId={getRowId}
          tableRef={ref}
          sorting={{ defaultValue: [{ id: 'name', desc: true }] }}
          filtering={{ defaultValue: [{ id: 'role', value: 'admin' }] }}
          pagination={{ pageSize: 1 }}
        />,
      );

      // One row per page on screen, but the export spans the whole filtered + sorted result.
      expect(bodyRowTexts(container)).toEqual(['Grace']);
      expect(getExportRows(ref.current)).toEqual([
        { name: 'Grace', role: 'admin' },
        { name: 'Ada', role: 'admin' },
      ]);
      expect(getExportRows(null)).toEqual([]);
      expect(getExportRows(undefined)).toEqual([]);
    });

    it('hands a callback tableRef the live instance and releases both ref forms on unmount', () => {
      const callbackRef = vi.fn();
      const callbackRender = render(<Table data={users} columns={baseColumns} getRowId={getRowId} tableRef={callbackRef} />);

      expect(callbackRef).toHaveBeenCalledTimes(1);
      const instance = callbackRef.mock.calls[0]?.[0] as TanStackTable<User>;
      expect(instance.getRowModel().rows.map(row => row.id)).toEqual(['1', '2', '3']);
      callbackRender.unmount();
      expect(callbackRef).toHaveBeenLastCalledWith(null);

      const objectRef: { current: TanStackTable<User> | null } = { current: null };
      const objectRender = render(<Table data={users} columns={baseColumns} getRowId={getRowId} tableRef={objectRef} />);
      expect(objectRef.current).not.toBeNull();
      objectRender.unmount();
      expect(objectRef.current).toBeNull();
    });
  });

  describe('customization surfaces', () => {
    it('lands classNames and slotProps on the correct slot owner nodes', () => {
      const { container } = render(
        <Table
          data={users}
          columns={baseColumns}
          getRowId={getRowId}
          classNames={{ cell: 'my-cell', headerContent: 'my-header-content' }}
          slotProps={{ table: { 'aria-label': 'Users' }, headerContent: { 'aria-label': 'Header content' } }}
        />,
      );

      expect(container.querySelector('table')).toHaveAttribute('aria-label', 'Users');
      expect(container.querySelector('td[data-slot="cell"]')).toHaveClass('tk-table-cell', 'my-cell');
      expect(container.querySelector('[data-slot="header-content"]')).toHaveClass('tk-table-header-content', 'my-header-content');
      expect(container.querySelector('[data-slot="header-content"]')).toHaveAttribute('aria-label', 'Header content');
    });

    it('layers provider theme defaultProps / className / classNames / slotProps beneath instance overrides', () => {
      const { container } = renderPlain(
        <TakeoffSparProvider
          components={{
            Table: {
              defaultProps: { size: 'small' },
              className: 'theme-root',
              classNames: { row: 'theme-row', headerCell: 'theme-header-cell' },
              slotProps: { table: { 'aria-label': 'Theme users' }, tableViewport: { title: 'theme-viewport' } },
            },
          }}
        >
          <Table
            data={users}
            columns={baseColumns}
            getRowId={getRowId}
            selection={{ mode: 'multiple' }}
            classNames={{ headerCell: 'instance-header-cell', selectionCell: 'instance-selection-cell' }}
            slotProps={{ table: { 'aria-label': 'Instance users' } }}
          />
        </TakeoffSparProvider>,
      );

      const root = container.querySelector('[data-slot="root"]');
      const viewport = container.querySelector('[data-slot="table-viewport"]');
      expect(root).toHaveClass('tk-table', 'theme-root');
      expect(root).toHaveAttribute('data-size', 'small');
      expect(viewport).toHaveAttribute('title', 'theme-viewport');
      expect(viewport).not.toHaveClass('theme-root');
      // Instance slotProps win over the theme layer for the same attribute.
      expect(screen.getByRole('table')).toHaveAccessibleName('Instance users');

      // Body rows carry the theme `row` class; the header row is a separate slot.
      const bodyRows = container.querySelectorAll('tbody tr');
      expect(bodyRows).toHaveLength(3);
      for (const row of bodyRows) expect(row).toHaveClass('tk-table-row', 'theme-row');
      expect(container.querySelector('thead tr')).toHaveClass('tk-table-header-row');
      expect(container.querySelector('thead tr')).not.toHaveClass('theme-row');

      // Theme and instance classes concatenate on the same owner node.
      expect(screen.getByRole('columnheader', { name: 'Role' })).toHaveClass('tk-table-header-cell', 'theme-header-cell', 'instance-header-cell');
      const selectionCells = container.querySelectorAll('[data-slot="selection-cell"]');
      expect(selectionCells).toHaveLength(4);
      for (const cell of selectionCells) {
        expect(cell).toHaveClass('tk-table-selection-cell', 'instance-selection-cell');
        expect(cell).not.toHaveClass('theme-header-cell');
      }
    });

    it('routes classNames.filterButton and slotProps.filterButton (theme + instance) onto the filter trigger', () => {
      // The ignored aria-label triggers the once-only dev warning; keep it out of the output.
      vi.spyOn(console, 'warn').mockImplementation(() => {});
      const columns: TableColumnDef<User>[] = [{ id: 'name', header: 'Name', accessor: 'name', filter: 'text' }];
      renderPlain(
        <TakeoffSparProvider
          components={{
            Table: {
              classNames: { filterButton: 'theme-filter-button' },
              slotProps: { filterButton: { title: 'Theme title', lang: 'en' } },
            },
          }}
        >
          <Table
            data={users}
            columns={columns}
            getRowId={getRowId}
            classNames={{ filterButton: 'instance-filter-button' }}
            slotProps={{ filterButton: { 'title': 'Instance title', 'aria-label': 'Filter names' } }}
          />
        </TakeoffSparProvider>,
      );

      // The name comes only from `labels`: a slotProps `aria-label` is ignored.
      const trigger = screen.getByRole('button', { name: 'Filter Name' });
      expect(trigger).toHaveClass('tk-table-filter-button', 'theme-filter-button', 'instance-filter-button');
      expect(trigger).toHaveAttribute('title', 'Instance title');
      expect(trigger).toHaveAttribute('lang', 'en');
      // `Popover.Trigger` owns the node: it keeps its own data-slot; the Table
      // slot name does not ride along, and the Table state hook still lands.
      expect(trigger).toHaveAttribute('data-slot', 'root');
      expect(trigger).not.toHaveAttribute('data-active');
    });

    it('composes slotProps.tableViewport (style + onScroll) with the built-in data-scrolled hook', () => {
      const onScroll = vi.fn();
      const { container } = render(<Table data={users} columns={baseColumns} getRowId={getRowId} slotProps={{ tableViewport: { style: { maxHeight: 280 }, onScroll } }} />);
      const viewport = container.querySelector('[data-slot="table-viewport"]') as HTMLElement;

      expect(viewport.style.maxHeight).toBe('280px');
      viewport.scrollTop = 20;
      fireEvent.scroll(viewport);
      viewport.scrollTop = 40;
      fireEvent.scroll(viewport);
      expect(onScroll).toHaveBeenCalledTimes(2);
      expect(viewport).toHaveAttribute('data-scrolled', '');

      viewport.scrollTop = 0;
      fireEvent.scroll(viewport);
      expect(onScroll).toHaveBeenCalledTimes(3);
      expect(viewport).not.toHaveAttribute('data-scrolled');
    });

    it("routes classNames and slotProps for every Table-owned slot to that slot's owner node", async () => {
      const user = userEvent.setup();
      // `filterButton` is intentionally absent: the trigger is a Popover-owned node and does not
      // currently receive the slot layers (reported separately), so it is not pinned here.
      const slots: [slot: TableSlot, dataSlot: string][] = [
        ['root', 'root'],
        ['tableViewport', 'table-viewport'],
        ['table', 'table'],
        ['header', 'header'],
        ['headerRow', 'header-row'],
        ['headerCell', 'header-cell'],
        ['headerContent', 'header-content'],
        ['sortTrigger', 'sort-trigger'],
        ['sortIcon', 'sort-icon'],
        ['body', 'body'],
        ['row', 'row'],
        ['cell', 'cell'],
        ['selectionCell', 'selection-cell'],
        ['expandCell', 'expand-cell'],
        ['expandButton', 'expand-button'],
        ['expandedRow', 'expanded-row'],
        ['filterPanel', 'filter-panel'],
        ['pagination', 'pagination'],
        ['paginationInfo', 'pagination-info'],
        ['paginationNav', 'pagination-nav'],
        ['paginationActions', 'pagination-actions'],
        ['paginationSize', 'pagination-size'],
        ['paginationGoToPage', 'pagination-go-to-page'],
        ['loading', 'loading'],
        ['empty', 'empty'],
      ];
      const classNames: ClassNamesMap<TableSlot> = Object.fromEntries(slots.map(([slot]) => [slot, `custom-${slot}`]));
      const slotProps: SlotPropsMap<TableSlot> = Object.fromEntries(slots.map(([slot]) => [slot, { title: `title-${slot}` }]));
      const columns: TableColumnDef<User>[] = [{ id: 'name', header: 'Name', accessor: 'name', sortable: true, filter: 'text' }];
      const expectSlotLayers = ([slot, dataSlot]: [TableSlot, string]) => {
        const nodes = document.querySelectorAll(`.custom-${slot}`);
        expect(nodes.length, slot).toBeGreaterThan(0);
        for (const node of nodes) {
          expect(node, slot).toHaveAttribute('data-slot', dataSlot);
          expect(node, slot).toHaveAttribute('title', `title-${slot}`);
        }
        // Every owner node of that slot carries the layer (none is skipped). Nested Spar parts
        // also emit `data-slot="root"`, so the Table root is matched by its canonical class.
        const ownerSelector = dataSlot === 'root' ? '.tk-table' : `[data-slot="${dataSlot}"]`;
        expect(document.querySelectorAll(`${ownerSelector}:not(.custom-${slot})`), slot).toHaveLength(0);
      };

      const populated = render(
        <Table
          data={manyUsers}
          columns={columns}
          getRowId={getRowId}
          classNames={classNames}
          slotProps={slotProps}
          selection={{ mode: 'multiple' }}
          expansion={{ defaultValue: { '1': true }, render: row => <span>Detail for {row.name}</span> }}
          pagination={{ pageSize: 5 }}
          loading
        />,
      );
      await user.click(screen.getByRole('button', { name: 'Filter Name' }));
      expect(await screen.findByRole('searchbox')).toBeInTheDocument();
      for (const entry of slots.filter(([slot]) => slot !== 'empty')) expectSlotLayers(entry);
      await user.keyboard('{Escape}');
      populated.unmount();

      render(<Table data={[]} columns={columns} getRowId={getRowId} classNames={classNames} slotProps={slotProps} />);
      expectSlotLayers(['empty', 'empty']);
      expect(screen.getByText('No data')).toHaveClass('tk-table-empty', 'custom-empty');
    });
  });
});
