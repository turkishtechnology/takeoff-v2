import { afterAll, afterEach, beforeAll, vi } from 'vitest';

import { within } from '../../test-utils';
import type { TableColumnDef } from './types';

/**
 * Shared Table test environment: stubs ResizeObserver (jsdom lacks it; Spar
 * Select/Popover content observe their anchor) and restores mocks after each test.
 * Call once at the top of every Table test file.
 */
export function setupTableTestEnv() {
  const originalResizeObserver = globalThis.ResizeObserver;
  beforeAll(() => {
    globalThis.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
  });

  afterAll(() => {
    globalThis.ResizeObserver = originalResizeObserver;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });
}

export interface User {
  id: string;
  name: string;
  role: string;
  age: number;
  profile: { city: string };
}

export const users: User[] = [
  { id: '1', name: 'Ada', role: 'admin', age: 42, profile: { city: 'London' } },
  { id: '2', name: 'Linus', role: 'user', age: 35, profile: { city: 'Helsinki' } },
  { id: '3', name: 'Grace', role: 'admin', age: 28, profile: { city: 'New York' } },
];

export const baseColumns: TableColumnDef<User>[] = [
  { id: 'name', header: 'Name', accessor: 'name', sortable: true },
  { id: 'role', header: 'Role', accessor: 'role' },
  { id: 'city', header: 'City', accessor: 'profile.city' }, // dot-path accessor
  { id: 'age', header: 'Age', accessor: row => row.age, align: 'end' }, // fn accessor
];

export const getRowId = (user: User) => user.id;
// 12 rows over a single Name column — enough for multi-page client pagination.
export const manyUsers: User[] = Array.from({ length: 12 }, (_, index) => ({
  id: String(index + 1),
  name: `User ${index + 1}`,
  role: index % 2 === 0 ? 'admin' : 'user',
  age: 20 + index,
  profile: { city: 'Istanbul' },
}));
export const nameColumns: TableColumnDef<User>[] = [{ id: 'name', header: 'Name', accessor: 'name' }];
export const bodyRowTexts = (container: HTMLElement) => Array.from(container.querySelectorAll('tbody tr')).map(row => row.querySelector('td')?.textContent);
export const goToPageButton = (container: HTMLElement) => within(container.querySelector('[data-slot="pagination-go-to-page"]') as HTMLElement).getByRole('button', { name: 'Go' });
