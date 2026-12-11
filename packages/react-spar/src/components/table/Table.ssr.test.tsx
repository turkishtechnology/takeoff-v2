import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { TakeoffSparProvider } from '../../provider';

import { Table } from './Table';
import type { TableColumnDef } from './types';

interface Row {
  id: string;
  name: string;
}

const columns: TableColumnDef<Row>[] = [{ id: 'name', header: 'Name', accessor: 'name', width: 120 }];
const data: Row[] = [{ id: '1', name: 'Ada' }];
const getRowId = (row: Row) => row.id;

describe('Table (server rendering)', () => {
  it('renders to a string without a client', () => {
    const html = renderToString(
      <TakeoffSparProvider>
        <Table data={data} columns={columns} getRowId={getRowId} />
      </TakeoffSparProvider>,
    );

    expect(html).toContain('<table');
    expect(html).toContain('Ada');
  });

  it('renders with column resizing on', () => {
    const html = renderToString(
      <TakeoffSparProvider>
        <Table data={data} columns={columns} getRowId={getRowId} columnResizing={{ defaultValue: { name: 130 } }} />
      </TakeoffSparProvider>,
    );

    expect(html).toContain('<table');
    expect(html).toContain('data-resize-mode="fit"');
  });
});
