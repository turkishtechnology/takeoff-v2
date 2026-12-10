import { fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProvider as render, screen } from '../../test-utils';
import { Table } from './Table';
import type { TableColumnDef } from './types';
import { type User, setupTableTestEnv, users, getRowId } from './Table.test-helpers';

setupTableTestEnv();

describe('Table (props-first)', () => {
  describe('sticky columns', () => {
    it('emits data-sticky + inline positioning on pinned cells', () => {
      const columns: TableColumnDef<User>[] = [
        { id: 'name', header: 'Name', accessor: 'name', sticky: 'left', width: 120 },
        { id: 'role', header: 'Role', accessor: 'role' },
      ];
      const { container } = render(<Table data={users} columns={columns} getRowId={getRowId} stickyHeader />);

      const stickyHeader = container.querySelector('th[data-sticky="left"]') as HTMLElement;
      expect(stickyHeader).toBeInTheDocument();
      expect(stickyHeader.style.position).toBe('sticky');
      expect(stickyHeader.style.left).toBe('0px');
      expect(container.querySelector('td[data-sticky="left"]')).toBeInTheDocument();

      const viewport = container.querySelector('[data-slot="table-viewport"]') as HTMLElement;
      expect(viewport).not.toHaveAttribute('data-scrolled');
      viewport.scrollTop = 20;
      fireEvent.scroll(viewport);
      expect(viewport).toHaveAttribute('data-scrolled', '');
      viewport.scrollTop = 0;
      fireEvent.scroll(viewport);
      expect(viewport).not.toHaveAttribute('data-scrolled');
    });

    it('offsets right pins from the right edge, pins utility cells with a left pin and layers z-index under stickyHeader', () => {
      const columns: TableColumnDef<User>[] = [
        { id: 'name', header: 'Name', accessor: 'name', sticky: 'left', width: 120 },
        { id: 'role', header: 'Role', accessor: 'role' },
        { id: 'city', header: 'City', accessor: 'profile.city', sticky: 'right', width: 100 },
        { id: 'age', header: 'Age', accessor: 'age', sticky: 'right', width: 80 },
      ];
      const { container } = render(<Table data={users} columns={columns} getRowId={getRowId} stickyHeader selection={{ mode: 'multiple' }} />);
      const [selectionTh, nameTh, roleTh, cityTh, ageTh] = Array.from(container.querySelectorAll<HTMLElement>('thead th'));
      const [selectionTd, nameTd, roleTd, cityTd, ageTd] = Array.from(container.querySelectorAll<HTMLElement>('tbody tr:first-child td'));

      // A left-pinned data column pulls the leading utility cell into the pinned group.
      expect(selectionTh).toHaveAttribute('data-sticky', 'left');
      expect(selectionTd).toHaveAttribute('data-sticky', 'left');
      expect(selectionTd.style.left).toBe('0px');
      expect(nameTd).toHaveAttribute('data-sticky', 'left');
      expect(nameTd.style.left).toBe('48px');
      expect(nameTd.style.width).toBe('120px');

      // Right pins accumulate the widths of the pins that follow them.
      expect(ageTd).toHaveAttribute('data-sticky', 'right');
      expect(ageTd.style.right).toBe('0px');
      expect(cityTh).toHaveAttribute('data-sticky', 'right');
      expect(cityTh.style.right).toBe('80px');
      expect(cityTd.style.right).toBe('80px');
      expect(cityTd.style.width).toBe('100px');

      // z-index layers: sticky body column (1) < sticky header (2) < pinned header corner (3).
      expect(nameTd.style.zIndex).toBe('1');
      expect(nameTd.style.top).toBe('');
      expect(roleTh).not.toHaveAttribute('data-sticky');
      expect(roleTh.style.position).toBe('sticky');
      expect(roleTh.style.top).toBe('0px');
      expect(roleTh.style.zIndex).toBe('2');
      expect(nameTh.style.zIndex).toBe('3');
      expect(ageTh.style.zIndex).toBe('3');

      // Unpinned, auto-width body cells get no inline positioning or width.
      expect(roleTd).not.toHaveAttribute('data-sticky');
      expect(roleTd.style.position).toBe('');
      expect(roleTd.style.width).toBe('');
    });

    it('warns in development when pinned columns are not contiguous against their edge', () => {
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
      const pinnedColumns = (sides: TableColumnDef<User>['sticky'][]) =>
        sides.map((sticky, index): TableColumnDef<User> => ({ id: `col-${index}`, header: `Col ${index}`, accessor: 'name', sticky, width: 100 }));

      const contiguous = render(<Table data={users} columns={pinnedColumns(['left', undefined, 'right'])} getRowId={getRowId} />);
      expect(consoleError).not.toHaveBeenCalledWith(expect.stringContaining('Non-contiguous'));
      contiguous.unmount();

      const splitLeft = render(<Table data={users} columns={pinnedColumns(['left', undefined, 'left'])} getRowId={getRowId} />);
      expect(consoleError).toHaveBeenCalledWith(expect.stringContaining('Non-contiguous left column pinning'));
      expect(consoleError).not.toHaveBeenCalledWith(expect.stringContaining('Non-contiguous right column pinning'));
      splitLeft.unmount();
      consoleError.mockClear();

      render(<Table data={users} columns={pinnedColumns(['right', undefined, 'right'])} getRowId={getRowId} />);
      expect(consoleError).toHaveBeenCalledWith(expect.stringContaining('Non-contiguous right column pinning'));
      expect(consoleError).not.toHaveBeenCalledWith(expect.stringContaining('Non-contiguous left column pinning'));
    });

    it('gives header and body cells an explicit width only for columns that declare one', () => {
      const columns: TableColumnDef<User>[] = [
        { id: 'name', header: 'Name', accessor: 'name', width: 200 },
        { id: 'role', header: 'Role', accessor: 'role' },
      ];
      const { container } = render(<Table data={users} columns={columns} getRowId={getRowId} />);
      const [nameTh, roleTh] = screen.getAllByRole('columnheader');
      const [nameTd, roleTd] = Array.from(container.querySelectorAll<HTMLElement>('tbody tr:first-child td'));

      expect(nameTh.style.width).toBe('200px');
      expect(nameTd.style.width).toBe('200px');
      // A width alone does not pin the column.
      expect(nameTd).not.toHaveAttribute('data-sticky');
      expect(nameTd.style.position).toBe('');
      expect(roleTh.style.width).toBe('');
      expect(roleTd.style.width).toBe('');
    });
  });
});
