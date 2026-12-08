import { describe, expect, it, vi } from 'vitest';

import { renderWithProvider as render } from '../../test-utils';
import { Table } from './Table';
import type { TableColumnDef } from './types';
import { type User, setupTableTestEnv, users, getRowId } from './Table.test-helpers';

setupTableTestEnv();

describe('Table direction-relative pins (start / end)', () => {
  const columns: TableColumnDef<User>[] = [
    { id: 'name', header: 'Name', accessor: 'name', sticky: 'start', width: 120 },
    { id: 'role', header: 'Role', accessor: 'role' },
    { id: 'city', header: 'City', accessor: 'profile.city', sticky: 'end', width: 100 },
    { id: 'age', header: 'Age', accessor: 'age', sticky: 'end', width: 80 },
  ];

  it('offsets start pins from the inline-start edge and end pins from the inline-end edge', () => {
    const { container } = render(<Table data={users} columns={columns} getRowId={getRowId} selection={{ mode: 'multiple' }} />);
    const [selectionTd, nameTd, roleTd, cityTd, ageTd] = Array.from(container.querySelectorAll<HTMLElement>('tbody tr:first-child td'));

    // The leading utility cell joins the start group under the same value.
    expect(selectionTd).toHaveAttribute('data-sticky', 'start');
    expect(selectionTd.style.insetInlineStart).toBe('0px');
    expect(nameTd).toHaveAttribute('data-sticky', 'start');
    expect(nameTd.style.position).toBe('sticky');
    expect(nameTd.style.insetInlineStart).toBe('48px');

    expect(ageTd).toHaveAttribute('data-sticky', 'end');
    expect(ageTd.style.insetInlineEnd).toBe('0px');
    expect(cityTd).toHaveAttribute('data-sticky', 'end');
    expect(cityTd.style.insetInlineEnd).toBe('80px');

    // No physical offset is written, so the browser resolves the edge from
    // the table's direction.
    for (const cell of [selectionTd, nameTd, cityTd, ageTd]) {
      expect(cell.style.left).toBe('');
      expect(cell.style.right).toBe('');
    }
    expect(roleTd).not.toHaveAttribute('data-sticky');
  });

  it('keeps left / right pins physical', () => {
    const physical: TableColumnDef<User>[] = [
      { id: 'name', header: 'Name', accessor: 'name', sticky: 'left', width: 120 },
      { id: 'role', header: 'Role', accessor: 'role' },
      { id: 'age', header: 'Age', accessor: 'age', sticky: 'right', width: 80 },
    ];
    const { container } = render(
      <div dir="rtl">
        <Table data={users} columns={physical} getRowId={getRowId} />
      </div>,
    );
    const [nameTd, , ageTd] = Array.from(container.querySelectorAll<HTMLElement>('tbody tr:first-child td'));
    expect(nameTd).toHaveAttribute('data-sticky', 'left');
    expect(nameTd.style.left).toBe('0px');
    expect(nameTd.style.insetInlineStart).toBe('');
    expect(ageTd).toHaveAttribute('data-sticky', 'right');
    expect(ageTd.style.right).toBe('0px');
  });

  it('warns about a start pin that is not against its edge', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const broken: TableColumnDef<User>[] = [
      { id: 'name', header: 'Name', accessor: 'name', sticky: 'start', width: 120 },
      { id: 'role', header: 'Role', accessor: 'role' },
      { id: 'age', header: 'Age', accessor: 'age', sticky: 'start', width: 80 },
    ];
    render(<Table data={users} columns={broken} getRowId={getRowId} />);
    expect(error).toHaveBeenCalledWith(expect.stringContaining('Non-contiguous start column pinning'));
    error.mockRestore();
  });
});
