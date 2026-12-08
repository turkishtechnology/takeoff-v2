import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { TakeoffSparProvider } from '../../provider';
import { render as renderPlain, renderWithProvider as render, screen, within } from '../../test-utils';
import { Table } from './Table';
import { resetTableDevWarnings } from './devWarnings';
import { formatLabel } from '../../utils';
import type { TableColumnDef, TableLabels } from './types';
import { type User, setupTableTestEnv, users, baseColumns, getRowId, manyUsers, bodyRowTexts } from './Table.test-helpers';

setupTableTestEnv();

describe('Table (props-first)', () => {
  describe('filtering', () => {
    // Two-tier API: declarative presets (`'text'`, `{ type: 'checkbox', options }`)
    // for the common cases, and a `render` escape hatch for everything else.
    // These cover both tiers plus the plumbing Table owns (trigger, Clear, active).

    it('filters rows from controlled column-filter state', () => {
      const columns: TableColumnDef<User>[] = [
        { id: 'role', header: 'Role', accessor: 'role', filter: 'text' },
        { id: 'name', header: 'Name', accessor: 'name' },
      ];
      const { container } = render(<Table data={users} columns={columns} getRowId={getRowId} filtering={{ value: [{ id: 'role', value: 'admin' }] }} />);

      expect(bodyRowTexts(container)).toEqual(['admin', 'admin']);
      expect(screen.queryByText('user')).not.toBeInTheDocument();
    });

    it('renders a filter trigger for filterable columns', () => {
      const columns: TableColumnDef<User>[] = [
        { id: 'role', header: 'Role', accessor: 'role', filter: 'text' },
        { id: 'name', header: 'Name', accessor: 'name' },
      ];
      render(<Table data={users} columns={columns} getRowId={getRowId} />);
      expect(screen.getByRole('button', { name: 'Filter Role' })).toBeInTheDocument();
      // Only the filterable column gets a trigger, and the panel is not mounted until opened.
      expect(screen.getAllByRole('button', { name: 'Filter Role' })).toHaveLength(1);
      expect(within(screen.getByRole('columnheader', { name: /Role/ })).getByRole('button', { name: 'Filter Role' })).toHaveAttribute('aria-expanded', 'false');
      expect(within(screen.getByRole('columnheader', { name: 'Name' })).queryByRole('button')).toBeNull();
      expect(document.querySelector('[data-slot="filter-panel"]')).toBeNull();
    });

    it('groups sort and filter controls in the header content slot', () => {
      const columns: TableColumnDef<User>[] = [{ id: 'name', header: 'Name', accessor: 'name', sortable: true, filter: 'text' }];
      const { container } = render(<Table data={users} columns={columns} getRowId={getRowId} />);
      const headerContent = container.querySelector('[data-slot="header-content"]') as HTMLElement;

      expect(within(headerContent).getByRole('button', { name: 'Name' })).toBeInTheDocument();
      expect(within(headerContent).getByRole('button', { name: 'Filter Name' })).toBeInTheDocument();
    });

    it('narrows rows through the `text` preset (string shorthand)', async () => {
      const user = userEvent.setup();
      const columns: TableColumnDef<User>[] = [{ id: 'name', header: 'Name', accessor: 'name', filter: 'text' }];
      const { container } = render(<Table data={users} columns={columns} getRowId={getRowId} />);

      await user.click(screen.getByRole('button', { name: 'Filter Name' }));
      await user.type(await screen.findByRole('searchbox'), 'Ada');
      expect(bodyRowTexts(container)).toEqual(['Ada']);
    });

    it('narrows rows through the `radio` preset and clears', async () => {
      const user = userEvent.setup();
      const columns: TableColumnDef<User>[] = [
        {
          id: 'role',
          header: 'Role',
          accessor: 'role',
          filter: {
            type: 'radio',
            options: [
              { label: 'Admin', value: 'admin' },
              { label: 'User', value: 'user' },
            ],
          },
        },
      ];
      const { container } = render(<Table data={users} columns={columns} getRowId={getRowId} />);

      await user.click(screen.getByRole('button', { name: 'Filter Role' }));
      await user.click(await screen.findByRole('radio', { name: 'User' }));
      expect(bodyRowTexts(container)).toEqual(['user']);

      await user.click(screen.getByRole('button', { name: 'Clear' }));
      expect(bodyRowTexts(container)).toEqual(['admin', 'user', 'admin']);
    });

    it('narrows rows through the `checkbox` preset (multi-select, membership)', async () => {
      const user = userEvent.setup();
      const columns: TableColumnDef<User>[] = [
        {
          id: 'role',
          header: 'Role',
          accessor: 'role',
          filter: {
            type: 'checkbox',
            options: [
              { label: 'Admin', value: 'admin' },
              { label: 'User', value: 'user' },
            ],
          },
        },
      ];
      const { container } = render(<Table data={users} columns={columns} getRowId={getRowId} />);

      await user.click(screen.getByRole('button', { name: 'Filter Role' }));
      await user.click(await screen.findByRole('checkbox', { name: 'Admin' }));
      expect(bodyRowTexts(container)).toEqual(['admin', 'admin']);
    });

    it('narrows rows through a custom `render` escape hatch', async () => {
      const user = userEvent.setup();
      const columns: TableColumnDef<User>[] = [
        {
          id: 'name',
          header: 'Name',
          accessor: 'name',
          filter: {
            render: ({ value, setValue }) => (
              <input aria-label="custom filter" value={typeof value === 'string' ? value : ''} onChange={event => setValue(event.target.value || undefined)} />
            ),
          },
        },
      ];
      const { container } = render(<Table data={users} columns={columns} getRowId={getRowId} />);

      await user.click(screen.getByRole('button', { name: 'Filter Name' }));
      await user.type(await screen.findByLabelText('custom filter'), 'Grace');
      expect(bodyRowTexts(container)).toEqual(['Grace']);
    });

    it('uses a custom isActive to drive the trigger active state', async () => {
      const user = userEvent.setup();
      const columns: TableColumnDef<User>[] = [
        {
          id: 'name',
          header: 'Name',
          accessor: 'name',
          filter: {
            isActive: value => typeof value === 'string' && value.length >= 2,
            render: ({ value, setValue }) => <input aria-label="filter" value={typeof value === 'string' ? value : ''} onChange={e => setValue(e.target.value || undefined)} />,
          },
        },
      ];
      render(<Table data={users} columns={columns} getRowId={getRowId} />);

      const trigger = screen.getByRole('button', { name: 'Filter Name' });
      expect(trigger).not.toHaveAttribute('data-active');

      await user.click(trigger);
      const input = await screen.findByLabelText('filter');
      await user.type(input, 'A'); // length 1 → still inactive by custom predicate
      expect(trigger).not.toHaveAttribute('data-active');
      await user.type(input, 'd'); // length 2 → active
      expect(trigger).toHaveAttribute('data-active');
    });

    it('seeds uncontrolled filters from defaultValue, reports ColumnFiltersState payloads and clears an emptied text filter', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const columns: TableColumnDef<User>[] = [{ id: 'name', header: 'Name', accessor: 'name', filter: { type: 'text', placeholder: 'Search names' } }];
      const { container } = render(<Table data={users} columns={columns} getRowId={getRowId} filtering={{ defaultValue: [{ id: 'name', value: 'a' }], onChange }} />);

      // Case-insensitive substring: "a" matches Ada + Grace, not Linus.
      expect(bodyRowTexts(container)).toEqual(['Ada', 'Grace']);
      const trigger = screen.getByRole('button', { name: 'Filter Name' });
      expect(trigger).toHaveClass('tk-table-filter-button');
      expect(trigger).toHaveAttribute('data-active', '');

      await user.click(trigger);
      const searchbox = await screen.findByRole('searchbox');
      expect(searchbox).toHaveAttribute('placeholder', 'Search names');
      expect(searchbox).toHaveValue('a');
      expect(searchbox.closest('[data-slot="filter-panel"]')).toHaveClass('tk-table-filter-panel-body');

      await user.type(searchbox, 'd');
      expect(onChange).toHaveBeenLastCalledWith([{ id: 'name', value: 'ad' }]);
      expect(bodyRowTexts(container)).toEqual(['Ada']);

      // Emptying the input writes `undefined`, which removes the filter entirely.
      await user.clear(searchbox);
      expect(onChange).toHaveBeenLastCalledWith([]);
      expect(bodyRowTexts(container)).toEqual(['Ada', 'Linus', 'Grace']);
      expect(trigger).not.toHaveAttribute('data-active');
      expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
    });

    it('localizes the filter trigger and Clear once on the root, for presets and render panels', async () => {
      const user = userEvent.setup();
      const columns: TableColumnDef<User>[] = [
        { id: 'name', header: 'Name', accessor: 'name', filter: 'text' },
        {
          id: 'role',
          header: 'Role',
          accessor: 'role',
          filter: {
            isActive: v => v != null,
            render: ({ setValue }) => (
              <button type="button" onClick={() => setValue('user')}>
                Only users
              </button>
            ),
          },
        },
      ];
      render(<Table data={users} columns={columns} getRowId={getRowId} labels={{ filterClear: 'Temizle', filterButton: 'Sütunu filtrele' }} />);

      const [nameTrigger, roleTrigger] = screen.getAllByRole('button', { name: 'Sütunu filtrele' });
      expect(screen.queryByRole('button', { name: 'Filter Name' })).not.toBeInTheDocument();

      await user.click(nameTrigger);
      await user.type(await screen.findByRole('searchbox'), 'a');
      expect(screen.getByRole('button', { name: 'Temizle' })).toBeInTheDocument();
      await user.keyboard('{Escape}');

      // A custom `render` panel gets the same localized button.
      await user.click(roleTrigger);
      await user.click(await screen.findByRole('button', { name: 'Only users' }));
      expect(screen.getByRole('button', { name: 'Temizle' })).toBeInTheDocument();
    });

    it('takes the select placeholder from `labels.filterSelectPlaceholder`', async () => {
      const user = userEvent.setup();
      const columns: TableColumnDef<User>[] = [{ id: 'role', header: 'Role', accessor: 'role', filter: { type: 'select', options: [{ label: 'Admin', value: 'admin' }] } }];
      render(<Table data={users} columns={columns} getRowId={getRowId} labels={{ filterSelectPlaceholder: 'Seçiniz' }} />);

      await user.click(screen.getByRole('button', { name: 'Filter Role' }));
      expect(within(document.querySelector('[data-slot="filter-panel"]') as HTMLElement).getByRole('combobox')).toHaveTextContent('Seçiniz');
    });

    it('falls back from a whitespace-only select `filter.placeholder` and hides the column-label span', async () => {
      const user = userEvent.setup();
      const columns: TableColumnDef<User>[] = [
        { id: 'role', header: 'Role', accessor: 'role', filter: { type: 'select', placeholder: '  ', options: [{ label: 'Admin', value: 'admin' }] } },
      ];
      render(<Table data={users} columns={columns} getRowId={getRowId} />);

      await user.click(screen.getByRole('button', { name: 'Filter Role' }));
      const panel = document.querySelector('[data-slot="filter-panel"]') as HTMLElement;
      expect(within(panel).getByRole('combobox', { name: 'Filter Role value Select' })).toHaveTextContent('Select');
      // The span only feeds aria-labelledby; browse mode must not read it twice.
      const labelSpan = within(panel).getByText('Filter Role value');
      expect(labelSpan).toHaveAttribute('aria-hidden', 'true');
    });

    it('warns once per column when a filter name falls back to the column id', () => {
      resetTableDevWarnings();
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const columns: TableColumnDef<User>[] = [
        { id: 'createdAt', header: () => 'Created', accessor: 'name', filter: 'text' },
        { id: 'role', header: () => 'Role', accessor: 'role', filter: { type: 'text', label: 'Role' } },
        { id: 'name', header: 'Name', accessor: 'name', filter: 'text' },
      ];
      const { rerender } = render(<Table data={users} columns={columns} getRowId={getRowId} />);
      rerender(<Table data={users} columns={columns} getRowId={getRowId} striped />);
      // A second table with the same column id does not warn again.
      render(<Table data={users} columns={columns} getRowId={getRowId} />);

      expect(screen.getAllByRole('button', { name: 'Filter createdAt' })).toHaveLength(2);
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn.mock.calls[0][0]).toContain('"createdAt"');
      expect(warn.mock.calls[0][0]).toContain('filter.label');
      warn.mockRestore();
    });

    it('takes filter-trigger, pagination and expand names from `labels`, ignoring slotProps aria-labels', async () => {
      const user = userEvent.setup();
      resetTableDevWarnings();
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      render(
        <Table
          data={manyUsers}
          getRowId={getRowId}
          pagination
          expansion={{ render: () => 'detail' }}
          columns={[{ id: 'name', header: 'Name', accessor: 'name', filter: 'text' }]}
          labels={{ paginationLandmark: 'Sayfalama', expandRow: 'Satırı aç', collapseRow: 'Satırı kapat', filterButton: 'Sütunu filtrele' }}
          slotProps={{ pagination: { 'aria-label': 'Sonuçlar' }, expandButton: { 'aria-label': 'Detay' }, filterButton: { 'aria-label': 'Ada göre filtrele' } }}
        />,
      );
      expect(screen.getByRole('button', { name: 'Sütunu filtrele' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Ada göre filtrele' })).not.toBeInTheDocument();
      // The dropped filter-trigger aria-label is flagged once, in development only.
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn.mock.calls[0][0]).toContain('labels.filterButton');
      warn.mockRestore();
      expect(screen.getByRole('navigation', { name: 'Sayfalama' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Detay' })).not.toBeInTheDocument();
      const [first] = screen.getAllByRole('button', { name: 'Satırı aç' });
      await user.click(first);
      expect(screen.getByRole('button', { name: 'Satırı kapat' })).toBeInTheDocument();
    });

    it('drops a slotProps `aria-labelledby` on the filter trigger too, and warns once', () => {
      resetTableDevWarnings();
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      render(
        <>
          <span id="outside-name">Outside name</span>
          <Table
            data={users}
            getRowId={getRowId}
            columns={[{ id: 'name', header: 'Name', accessor: 'name', filter: 'text' }]}
            slotProps={{ filterButton: { 'aria-labelledby': 'outside-name' } }}
          />
        </>,
      );
      const trigger = screen.getByRole('button', { name: 'Filter Name' });
      expect(trigger).not.toHaveAttribute('aria-labelledby');
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn.mock.calls[0][0]).toContain("['aria-labelledby']");
      warn.mockRestore();
    });

    it('merges instance `labels` over provider defaultProps labels key by key', () => {
      renderPlain(
        <TakeoffSparProvider components={{ Table: { defaultProps: { labels: { noData: 'Veri yok', filterButton: 'Sütunu filtrele' } } } }}>
          <Table data={[]} columns={[{ id: 'name', header: 'Name', accessor: 'name', filter: 'text' }]} getRowId={getRowId} labels={{ noData: 'Kayıt bulunamadı' }} />
        </TakeoffSparProvider>,
      );
      expect(screen.getByText('Kayıt bulunamadı')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Sütunu filtrele' })).toBeInTheDocument();
    });

    it("keeps Spinner's provider aria-label unless `labels.loading` is set", () => {
      const { rerender } = renderPlain(
        <TakeoffSparProvider components={{ Spinner: { defaultProps: { 'aria-label': 'Yükleniyor' } } }}>
          <Table data={users} columns={baseColumns} getRowId={getRowId} loading />
        </TakeoffSparProvider>,
      );
      expect(screen.getByRole('status', { name: 'Yükleniyor' })).toBeInTheDocument();
      rerender(
        <TakeoffSparProvider components={{ Spinner: { defaultProps: { 'aria-label': 'Yükleniyor' } } }}>
          <Table data={users} columns={baseColumns} getRowId={getRowId} loading labels={{ loading: 'Tablo yükleniyor' }} />
        </TakeoffSparProvider>,
      );
      expect(screen.getByRole('status', { name: 'Tablo yükleniyor' })).toBeInTheDocument();
    });

    it('leaves the empty cell blank when emptyState is null', () => {
      const { container } = render(<Table data={[]} columns={baseColumns} getRowId={getRowId} emptyState={null} />);
      expect(screen.queryByText('No data')).not.toBeInTheDocument();
      expect(container.querySelector('[data-slot="empty"]')).toBeEmptyDOMElement();
    });

    it('leaves the empty cell blank when emptyState is false', () => {
      const { container } = render(<Table data={[]} columns={baseColumns} getRowId={getRowId} emptyState={false} />);
      expect(screen.queryByText('No data')).not.toBeInTheDocument();
      expect(container.querySelector('[data-slot="empty"]')).toBeEmptyDOMElement();
    });

    it('fills {total} in the noItems label', () => {
      render(<Table data={[]} columns={baseColumns} getRowId={getRowId} labels={{ noItems: '{total} kayıt' }} pagination />);
      expect(screen.getByText('0 kayıt')).toBeInTheDocument();
    });

    it('ignores non-string label values instead of crashing', () => {
      const loose = JSON.parse('{"pageStatus": 1, "noData": null}') as Partial<TableLabels>;
      render(<Table data={manyUsers} columns={baseColumns} getRowId={getRowId} pagination labels={loose} />);
      expect(screen.getByText(/^Page 1 of \d+$/)).toBeInTheDocument();
    });

    it('keeps the pagination role fixed even when slotProps set one', () => {
      render(<Table data={manyUsers} columns={baseColumns} getRowId={getRowId} pagination slotProps={{ pagination: { role: 'region' } }} />);
      expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();
    });

    it('leaves unknown and inherited template keys literal', () => {
      expect(formatLabel('{page} {constructor} {nope}', { page: 2 })).toBe('2 {constructor} {nope}');
    });

    it('falls back to the default select placeholder when given an empty string', async () => {
      const user = userEvent.setup();
      const columns: TableColumnDef<User>[] = [
        { id: 'role', header: 'Role', accessor: 'role', filter: { type: 'select', placeholder: '', options: [{ label: 'Admin', value: 'admin' }] } },
      ];
      render(<Table data={users} columns={columns} getRowId={getRowId} />);

      await user.click(screen.getByRole('button', { name: 'Filter Role' }));
      expect(within(document.querySelector('[data-slot="filter-panel"]') as HTMLElement).getByRole('combobox')).toHaveTextContent('Select');
    });

    it('keeps the page-jump submit named `Go` when only `pageJumpInput` is translated', () => {
      render(<Table data={manyUsers} columns={baseColumns} getRowId={getRowId} pagination={{ pageSize: 10 }} labels={{ pageJumpInput: 'Sayfaya git' }} />);
      expect(screen.getByRole('spinbutton', { name: 'Sayfaya git' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Go' })).toBeInTheDocument();
    });

    it('names filter triggers and fields after their column by default', async () => {
      const user = userEvent.setup();
      const columns: TableColumnDef<User>[] = [{ id: 'name', header: 'Name', accessor: 'name', filter: 'text' }];
      render(<Table data={users} columns={columns} getRowId={getRowId} />);

      await user.click(screen.getByRole('button', { name: 'Filter Name' }));
      expect(await screen.findByRole('searchbox', { name: 'Filter Name value' })).toBeInTheDocument();
    });

    it('names the text filter after its column even when a placeholder is set', async () => {
      const user = userEvent.setup();
      const columns: TableColumnDef<User>[] = [
        { id: 'name', header: 'Name', accessor: 'name', filter: { type: 'text', placeholder: 'Search…' } },
        { id: 'role', header: 'Role', accessor: 'role', filter: { type: 'text', placeholder: 'Search…' } },
        { id: 'city', header: '  ', accessor: 'profile.city', filter: 'text' },
      ];
      render(<Table data={users} columns={columns} getRowId={getRowId} />);

      await user.click(screen.getByRole('button', { name: 'Filter Name' }));
      expect(await screen.findByRole('searchbox', { name: 'Filter Name value' })).toHaveAttribute('placeholder', 'Search…');
      await user.keyboard('{Escape}');

      await user.click(screen.getByRole('button', { name: 'Filter Role' }));
      expect(await screen.findByRole('searchbox', { name: 'Filter Role value' })).toHaveAttribute('placeholder', 'Search…');
      await user.keyboard('{Escape}');

      // A blank header falls back to the column id.
      await user.click(screen.getByRole('button', { name: 'Filter city' }));
      expect(await screen.findByRole('searchbox', { name: 'Filter city value' })).toBeInTheDocument();
    });

    it('names the select filter trigger with the column label plus its visible value', async () => {
      const user = userEvent.setup();
      const columns: TableColumnDef<User>[] = [{ id: 'role', header: 'Role', accessor: 'role', filter: { type: 'select', options: [{ label: 'Admin', value: 'admin' }] } }];
      render(<Table data={users} columns={columns} getRowId={getRowId} />);

      await user.click(screen.getByRole('button', { name: 'Filter Role' }));
      const panel = document.querySelector('[data-slot="filter-panel"]') as HTMLElement;
      const trigger = within(panel).getByRole('combobox', { name: 'Filter Role value Select' });
      expect(trigger).not.toHaveAttribute('aria-label');
      await user.click(trigger);
      // The listbox is named by the column label itself, not by the trigger
      // (which a name computation would reduce to the chosen option).
      expect(await screen.findByRole('listbox')).toHaveAccessibleName('Filter Role value');
      await user.click(await screen.findByRole('option', { name: 'Admin' }));
      expect(within(panel).getByRole('combobox', { name: 'Filter Role value Admin' })).toHaveTextContent('Admin');
    });

    it('names the radio and checkbox filter groups after their column', async () => {
      const user = userEvent.setup();
      const options = [{ label: 'Admin', value: 'admin' }];
      const columns: TableColumnDef<User>[] = [
        { id: 'role', header: 'Role', accessor: 'role', filter: { type: 'radio', options } },
        { id: 'city', header: 'City', accessor: 'profile.city', filter: { type: 'checkbox', options: [{ label: 'Istanbul', value: 'Istanbul' }] } },
      ];
      render(<Table data={users} columns={columns} getRowId={getRowId} />);

      await user.click(screen.getByRole('button', { name: 'Filter Role' }));
      expect(await screen.findByRole('radiogroup', { name: 'Filter Role value' })).toBeInTheDocument();
      await user.keyboard('{Escape}');

      await user.click(screen.getByRole('button', { name: 'Filter City' }));
      expect(await screen.findByRole('group', { name: 'Filter City value' })).toContainElement(screen.getByRole('checkbox', { name: 'Istanbul' }));
      expect(screen.getByRole('group', { name: 'Filter City value' })).toHaveClass('tk-table-filter-panel-body');
    });

    it('exposes the checkbox options group as the filterOptions slot', async () => {
      const user = userEvent.setup();
      const columns: TableColumnDef<User>[] = [
        { id: 'city', header: 'City', accessor: 'profile.city', filter: { type: 'checkbox', options: [{ label: 'Istanbul', value: 'Istanbul' }] } },
      ];
      renderPlain(
        <TakeoffSparProvider components={{ Table: { classNames: { filterOptions: 'theme-options' } } }}>
          <Table data={users} columns={columns} getRowId={getRowId} classNames={{ filterOptions: 'my-options' }} slotProps={{ filterOptions: { 'aria-label': 'ignored' } }} />
        </TakeoffSparProvider>,
      );

      await user.click(screen.getByRole('button', { name: 'Filter City' }));
      const group = await screen.findByRole('group', { name: 'Filter City value' });
      expect(group).toHaveClass('tk-table-filter-panel-body', 'theme-options', 'my-options');
      expect(group).toHaveAttribute('data-slot', 'filter-options');
    });

    it('passes the formatted field label to a custom filter.render', async () => {
      const user = userEvent.setup();
      const columns: TableColumnDef<User>[] = [
        {
          id: 'age',
          header: 'Age',
          accessor: 'age',
          filter: { render: ({ fieldLabel }) => <input aria-label={fieldLabel} /> },
        },
      ];
      render(<Table data={users} columns={columns} getRowId={getRowId} labels={{ filterValue: '{column} filtre değeri' }} />);

      await user.click(screen.getByRole('button', { name: 'Filter Age' }));
      expect(await screen.findByRole('textbox', { name: 'Age filtre değeri' })).toBeInTheDocument();
    });

    it('takes `{column}` from `filter.label` over the header and id', async () => {
      const user = userEvent.setup();
      const columns: TableColumnDef<User>[] = [
        { id: 'createdAt', header: () => <span>Oluşturma</span>, accessor: 'name', filter: { type: 'text', label: 'Oluşturma' } },
        { id: 'role', header: 'Role', accessor: 'role', filter: { type: 'text', label: '  ' } },
      ];
      render(<Table data={users} columns={columns} getRowId={getRowId} labels={{ filterButton: '{column} sütununu filtrele', filterValue: '{column} filtre değeri' }} />);

      // A node header uses `filter.label` instead of the id.
      expect(screen.queryByRole('button', { name: 'createdAt sütununu filtrele' })).not.toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Oluşturma sütununu filtrele' }));
      expect(await screen.findByRole('searchbox', { name: 'Oluşturma filtre değeri' })).toBeInTheDocument();
      await user.keyboard('{Escape}');

      // A blank `filter.label` falls back to the header text.
      expect(screen.getByRole('button', { name: 'Role sütununu filtrele' })).toBeInTheDocument();
    });

    it('ignores a non-string `filter.label` and falls back to the header text', () => {
      // Loose data (e.g. JSON) can put a non-string where `label` is typed as one.
      const filter = { type: 'text', label: 42 } as unknown as TableColumnDef<User>['filter'];
      render(<Table data={users} columns={[{ id: 'name', header: 'Name', accessor: 'name', filter }]} getRowId={getRowId} />);
      expect(screen.getByRole('button', { name: 'Filter Name' })).toBeInTheDocument();
    });

    it('keeps the checkbox filter group named by `labels`, ignoring slotProps naming attributes', async () => {
      const user = userEvent.setup();
      render(
        <>
          <span id="outside-group-name">Outside</span>
          <Table
            data={users}
            columns={[{ id: 'role', header: 'Role', accessor: 'role', filter: { type: 'checkbox', options: [{ label: 'Admin', value: 'admin' }] } }]}
            getRowId={getRowId}
            slotProps={{ filterOptions: { 'role': 'list', 'aria-label': 'Custom', 'aria-labelledby': 'outside-group-name', 'title': 'kept' } }}
          />
        </>,
      );
      await user.click(screen.getByRole('button', { name: 'Filter Role' }));
      const group = await screen.findByRole('group', { name: 'Filter Role value' });
      expect(group).not.toHaveAttribute('aria-labelledby');
      // Non-naming attributes still pass through.
      expect(group).toHaveAttribute('title', 'kept');
    });

    it('names each filter trigger and filter field after its column through `{column}`', async () => {
      const user = userEvent.setup();
      const columns: TableColumnDef<User>[] = [
        { id: 'name', header: 'Name', accessor: 'name', filter: 'text' },
        { id: 'role', header: () => 'Role', accessor: 'role', filter: { type: 'select', options: [{ label: 'Admin', value: 'admin' }] } },
      ];
      render(<Table data={users} columns={columns} getRowId={getRowId} labels={{ filterButton: '{column} filtrele', filterValue: '{column} değeri' }} />);

      await user.click(screen.getByRole('button', { name: 'Name filtrele' }));
      expect(await screen.findByRole('searchbox', { name: 'Name değeri' })).toBeInTheDocument();
      await user.keyboard('{Escape}');

      // A non-string header falls back to the column id.
      await user.click(screen.getByRole('button', { name: 'role filtrele' }));
      expect(within(document.querySelector('[data-slot="filter-panel"]') as HTMLElement).getByRole('combobox', { name: 'role değeri Select' })).toBeInTheDocument();
    });

    it('localizes pagination, selection, expansion, empty and loading strings through `labels`', async () => {
      const user = userEvent.setup();
      const labels = {
        noData: 'Veri yok',
        loading: 'Yükleniyor',
        paginationLandmark: 'Sayfalama',
        pageStatus: 'Sayfa {page} / {pageCount}',
        itemsRange: '{total} kayıttan {start}-{end}',
        firstPage: 'İlk sayfa',
        previousPage: 'Önceki sayfa',
        nextPage: 'Sonraki sayfa',
        lastPage: 'Son sayfa',
        pageButton: '{page}. sayfaya git',
        currentPageButton: '{page}. sayfa, geçerli sayfa',
        rowsPerPage: 'Sayfa başına satır',
        pageJumpInput: 'Sayfaya git',
        pageJumpSubmit: 'Git',
        selectAllRows: 'Tüm satırları seç',
        selectRow: 'Satırı seç',
        expandRow: 'Satırı aç',
        collapseRow: 'Satırı kapat',
        rowDetails: 'Satır detayı',
      };
      const { rerender } = render(
        <Table
          data={manyUsers}
          columns={baseColumns}
          getRowId={getRowId}
          labels={labels}
          pagination={{ pageSize: 10 }}
          selection={{ mode: 'multiple' }}
          expansion={{ render: () => 'detail' }}
        />,
      );

      expect(screen.getByRole('navigation', { name: 'Sayfalama' })).toBeInTheDocument();
      expect(screen.getByText(/^Sayfa 1 \/ \d+$/)).toBeInTheDocument();
      expect(screen.getByText(new RegExp(`^${manyUsers.length} kayıttan 1-10$`))).toBeInTheDocument();
      for (const name of ['İlk sayfa', 'Önceki sayfa', 'Sonraki sayfa', 'Son sayfa', '1. sayfa, geçerli sayfa', '2. sayfaya git']) {
        expect(screen.getByRole('button', { name })).toBeInTheDocument();
      }
      expect(screen.getByRole('combobox', { name: 'Sayfa başına satır' })).toBeInTheDocument();
      expect(screen.getByRole('spinbutton', { name: 'Sayfaya git' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Git' })).toBeInTheDocument();
      expect(screen.getByRole('checkbox', { name: 'Tüm satırları seç' })).toBeInTheDocument();
      expect(screen.getAllByRole('checkbox', { name: 'Satırı seç' }).length).toBe(10);
      expect(screen.getByText('Satır detayı')).toBeInTheDocument();
      const [firstExpand] = screen.getAllByRole('button', { name: 'Satırı aç' });
      await user.click(firstExpand);
      expect(screen.getByRole('button', { name: 'Satırı kapat' })).toBeInTheDocument();

      rerender(<Table data={[]} columns={baseColumns} getRowId={getRowId} labels={{ ...labels, noItems: 'Kayıt yok', pageStatusUnknown: 'Sayfa {page}' }} pagination />);
      expect(screen.getByText('Veri yok')).toBeInTheDocument();
      expect(screen.getByText('Kayıt yok')).toBeInTheDocument();
      expect(screen.getByText('Sayfa 1')).toBeInTheDocument();
      rerender(<Table data={users} columns={baseColumns} getRowId={getRowId} labels={{ rowSelection: 'Satır seçimi' }} selection={{ mode: 'single' }} />);
      expect(screen.getByText('Satır seçimi')).toBeInTheDocument();
      rerender(<Table data={users} columns={baseColumns} getRowId={getRowId} labels={labels} loading />);
      expect(screen.getByRole('status', { name: 'Yükleniyor' })).toBeInTheDocument();
    });

    it('takes the filter labels app-wide from provider defaultProps', async () => {
      const user = userEvent.setup();
      const columns: TableColumnDef<User>[] = [{ id: 'name', header: 'Name', accessor: 'name', filter: 'text' }];
      renderPlain(
        <TakeoffSparProvider components={{ Table: { defaultProps: { labels: { filterClear: 'Temizle', filterButton: 'Sütunu filtrele' } } } }}>
          <Table data={users} columns={columns} getRowId={getRowId} />
        </TakeoffSparProvider>,
      );

      await user.click(screen.getByRole('button', { name: 'Sütunu filtrele' }));
      await user.type(await screen.findByRole('searchbox'), 'a');
      expect(screen.getByRole('button', { name: 'Temizle' })).toBeInTheDocument();
    });

    it('falls back to the default labels when given empty or whitespace-only strings', async () => {
      const user = userEvent.setup();
      const columns: TableColumnDef<User>[] = [{ id: 'name', header: 'Name', accessor: 'name', filter: 'text' }];
      render(<Table data={users} columns={columns} getRowId={getRowId} labels={{ filterClear: '   ', filterButton: '' }} />);

      await user.click(screen.getByRole('button', { name: 'Filter Name' }));
      await user.type(await screen.findByRole('searchbox'), 'a');
      expect(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument();
    });

    it('removes the checkbox filter once the last option is unchecked', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const columns: TableColumnDef<User>[] = [
        {
          id: 'role',
          header: 'Role',
          accessor: 'role',
          filter: {
            type: 'checkbox',
            options: [
              { label: 'Admin', value: 'admin' },
              { label: 'User', value: 'user' },
            ],
          },
        },
      ];
      const { container } = render(<Table data={users} columns={columns} getRowId={getRowId} filtering={{ onChange }} />);

      await user.click(screen.getByRole('button', { name: 'Filter Role' }));
      await user.click(await screen.findByRole('checkbox', { name: 'Admin' }));
      await user.click(screen.getByRole('checkbox', { name: 'User' }));
      expect(onChange).toHaveBeenLastCalledWith([{ id: 'role', value: ['admin', 'user'] }]);
      expect(bodyRowTexts(container)).toEqual(['admin', 'user', 'admin']);

      await user.click(screen.getByRole('checkbox', { name: 'Admin' }));
      expect(onChange).toHaveBeenLastCalledWith([{ id: 'role', value: ['user'] }]);
      expect(bodyRowTexts(container)).toEqual(['user']);

      await user.click(screen.getByRole('checkbox', { name: 'User' }));
      expect(onChange).toHaveBeenLastCalledWith([]);
      expect(bodyRowTexts(container)).toEqual(['admin', 'user', 'admin']);
      expect(screen.getByRole('button', { name: 'Filter Role' })).not.toHaveAttribute('data-active');
    });

    it('renders the `multi-select` preset as a checkbox list with membership matching', async () => {
      const user = userEvent.setup();
      const columns: TableColumnDef<User>[] = [
        {
          id: 'name',
          header: 'Name',
          accessor: 'name',
          filter: {
            type: 'multi-select',
            options: [
              { label: 'Ada', value: 'Ada' },
              { label: 'Grace', value: 'Grace' },
              { label: 'Linus', value: 'Linus' },
            ],
          },
        },
      ];
      const { container } = render(<Table data={users} columns={columns} getRowId={getRowId} />);

      await user.click(screen.getByRole('button', { name: 'Filter Name' }));
      expect(await screen.findAllByRole('checkbox')).toHaveLength(3);
      await user.click(screen.getByRole('checkbox', { name: 'Linus' }));
      await user.click(screen.getByRole('checkbox', { name: 'Ada' }));
      expect(bodyRowTexts(container)).toEqual(['Ada', 'Linus']);
    });

    it('uses equality (not substring) for the `select` preset and labels its trigger from the selection', async () => {
      const user = userEvent.setup();
      const roleOptions = [
        { label: 'Admin', value: 'admin' },
        { label: 'User', value: 'user' },
      ];
      const columns: TableColumnDef<User>[] = [
        { id: 'name', header: 'Name', accessor: 'name' },
        { id: 'role', header: 'Role', accessor: 'role', filter: { type: 'select', placeholder: 'Pick a role', options: roleOptions } },
      ];
      const ui = (value: string) => <Table data={users} columns={columns} getRowId={getRowId} filtering={{ value: [{ id: 'role', value }] }} />;
      const { container, rerender } = render(ui('adm'));

      // A partial value matches nothing under equality.
      expect(screen.getByText('No data')).toBeInTheDocument();

      rerender(ui('admin'));
      expect(bodyRowTexts(container)).toEqual(['Ada', 'Grace']);
      await user.click(screen.getByRole('button', { name: 'Filter Role' }));
      const panel = document.querySelector('[data-slot="filter-panel"]') as HTMLElement;
      expect(within(panel).getByRole('combobox')).toHaveTextContent('Admin');
    });

    it('labels the `select` preset trigger with the placeholder, or "Select" by default, while nothing is chosen', async () => {
      const user = userEvent.setup();
      const options = [{ label: 'Admin', value: 'admin' }];
      const withPlaceholder: TableColumnDef<User>[] = [{ id: 'role', header: 'Role', accessor: 'role', filter: { type: 'select', placeholder: 'Pick a role', options } }];
      const { unmount } = render(<Table data={users} columns={withPlaceholder} getRowId={getRowId} />);

      await user.click(screen.getByRole('button', { name: 'Filter Role' }));
      expect(within(document.querySelector('[data-slot="filter-panel"]') as HTMLElement).getByRole('combobox')).toHaveTextContent('Pick a role');
      unmount();

      const withoutPlaceholder: TableColumnDef<User>[] = [{ id: 'role', header: 'Role', accessor: 'role', filter: { type: 'select', options } }];
      render(<Table data={users} columns={withoutPlaceholder} getRowId={getRowId} />);
      await user.click(screen.getByRole('button', { name: 'Filter Role' }));
      expect(within(document.querySelector('[data-slot="filter-panel"]') as HTMLElement).getByRole('combobox')).toHaveTextContent('Select');
    });

    it('hands a custom render the column and a close() that dismisses the popover', async () => {
      const user = userEvent.setup();
      const columns: TableColumnDef<User>[] = [
        {
          id: 'name',
          header: 'Name',
          accessor: 'name',
          filter: {
            render: ({ column, close }) => (
              <button type="button" onClick={close}>
                Done with {column.id}
              </button>
            ),
          },
        },
      ];
      render(<Table data={users} columns={columns} getRowId={getRowId} />);
      const trigger = screen.getByRole('button', { name: 'Filter Name' });

      await user.click(trigger);
      expect(trigger).toHaveAttribute('aria-expanded', 'true');
      await user.click(await screen.findByRole('button', { name: 'Done with name' }));
      expect(screen.queryByRole('button', { name: 'Done with name' })).not.toBeInTheDocument();
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });

    it('picks a value from the `select` preset without dismissing the filter popover', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const columns: TableColumnDef<User>[] = [
        {
          id: 'role',
          header: 'Role',
          accessor: 'role',
          filter: {
            type: 'select',
            options: [
              { label: 'Admin', value: 'admin' },
              { label: 'User', value: 'user' },
            ],
          },
        },
      ];
      const { container } = render(<Table data={users} columns={columns} getRowId={getRowId} filtering={{ onChange }} />);
      const trigger = screen.getByRole('button', { name: 'Filter Role' });

      await user.click(trigger);
      const panel = document.querySelector('[data-slot="filter-panel"]') as HTMLElement;
      await user.click(within(panel).getByRole('combobox'));

      // The listbox is portalled into the panel, so opening and focusing it is
      // not an outside interaction for the surrounding Popover.
      const listbox = await screen.findByRole('listbox');
      expect(panel).toContainElement(listbox);
      expect(trigger).toHaveAttribute('aria-expanded', 'true');

      await user.click(within(listbox).getByRole('option', { name: 'User' }));

      expect(onChange).toHaveBeenLastCalledWith([{ id: 'role', value: 'user' }]);
      expect(bodyRowTexts(container)).toEqual(['user']);
      expect(trigger).toHaveAttribute('aria-expanded', 'true');
      expect(trigger).toHaveAttribute('data-active', '');
      expect(within(panel).getByRole('combobox')).toHaveTextContent('User');
      expect(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument();
    });

    it('prefers an explicit filterFn over the value-shape default', () => {
      const columns: TableColumnDef<User>[] = [
        { id: 'name', header: 'Name', accessor: 'name' },
        {
          id: 'age',
          header: 'Age',
          accessor: 'age',
          // "Minimum age" — the shape default for a number would be strict equality.
          filter: { filterFn: (row, columnId, value) => row.getValue<number>(columnId) >= Number(value), render: () => null },
        },
      ];
      const { container } = render(<Table data={users} columns={columns} getRowId={getRowId} filtering={{ value: [{ id: 'age', value: 35 }] }} />);
      expect(bodyRowTexts(container)).toEqual(['Ada', 'Linus']);
    });

    it('matches a custom render filter by value shape when no filterFn is given (array → membership, other → equality)', () => {
      const columns: TableColumnDef<User>[] = [
        { id: 'name', header: 'Name', accessor: 'name' },
        { id: 'role', header: 'Role', accessor: 'role', filter: { render: () => null } },
        { id: 'age', header: 'Age', accessor: 'age', filter: { render: () => null } },
      ];
      const ui = (filters: { id: string; value: unknown }[]) => <Table data={users} columns={columns} getRowId={getRowId} filtering={{ value: filters }} />;
      const { container, rerender } = render(ui([{ id: 'role', value: ['user', 'guest'] }]));
      expect(bodyRowTexts(container)).toEqual(['Linus']);

      rerender(ui([{ id: 'age', value: 28 }]));
      expect(bodyRowTexts(container)).toEqual(['Grace']);
    });

    it('does not narrow rows or mark triggers active for empty controlled filter values', () => {
      const columns: TableColumnDef<User>[] = [
        { id: 'name', header: 'Name', accessor: 'name', filter: 'text' },
        { id: 'role', header: 'Role', accessor: 'role', filter: { type: 'checkbox', options: [{ label: 'Admin', value: 'admin' }] } },
        { id: 'city', header: 'City', accessor: 'profile.city', filter: { type: 'select', options: [{ label: 'London', value: 'London' }] } },
        { id: 'age', header: 'Age', accessor: 'age', filter: { render: () => null } },
      ];
      const { container } = render(
        <Table
          data={users}
          columns={columns}
          getRowId={getRowId}
          filtering={{
            value: [
              { id: 'name', value: '' },
              { id: 'role', value: [] },
              { id: 'city', value: '' },
              { id: 'age', value: '' },
            ],
          }}
        />,
      );

      expect(bodyRowTexts(container)).toEqual(['Ada', 'Linus', 'Grace']);
      // Each trigger is named after its column through the default `Filter {column}`.
      const triggers = ['Name', 'Role', 'City', 'Age'].map(column => screen.getByRole('button', { name: `Filter ${column}` }));
      for (const trigger of triggers) expect(trigger).not.toHaveAttribute('data-active');
    });

    it('opens the filter popover from the keyboard, focuses its control and dismisses on Escape or an outside press', async () => {
      const user = userEvent.setup();
      const columns: TableColumnDef<User>[] = [{ id: 'name', header: 'Name', accessor: 'name', filter: 'text' }];
      render(<Table data={users} columns={columns} getRowId={getRowId} />);
      const trigger = screen.getByRole('button', { name: 'Filter Name' });

      trigger.focus();
      await user.keyboard('{Enter}');
      const searchbox = await screen.findByRole('searchbox');
      expect(trigger).toHaveAttribute('aria-expanded', 'true');
      expect(searchbox).toHaveFocus();
      // The trigger controls the Table-classed popover content that hosts the panel slot.
      const content = document.getElementById(trigger.getAttribute('aria-controls') ?? '');
      expect(content).toHaveClass('tk-table-filter-panel');
      expect(content).toContainElement(document.querySelector('[data-slot="filter-panel"]'));
      expect(content).toContainElement(searchbox);

      await user.keyboard('{Escape}');
      expect(screen.queryByRole('searchbox')).toBeNull();
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
      expect(trigger).toHaveFocus();

      await user.click(trigger);
      expect(await screen.findByRole('searchbox')).toBeInTheDocument();
      await user.click(document.body);
      expect(screen.queryByRole('searchbox')).toBeNull();
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });
  });
});
