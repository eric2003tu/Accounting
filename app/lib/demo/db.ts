/**
 * In-browser demo database.
 *
 * AccPlan is a frontend-only app: every client in `app/lib/clients` reads and
 * writes these tables instead of calling a server. Tables start from the seed
 * in ./seed.ts and are saved to localStorage, so anything you create, edit or
 * delete survives page reloads. Call `resetDemoData()` to start over.
 */
import {
  MOCK_ACCOUNTS,
  MOCK_BUSINESSES,
  MOCK_BUSINESS_USERS,
  MOCK_CATEGORIES,
  MOCK_CONTACTS,
  MOCK_FISCAL_YEARS,
  MOCK_JOURNAL_ENTRIES,
  MOCK_NOTIFICATIONS,
  MOCK_OWNER_APPLICATIONS,
  MOCK_PAYABLES,
  MOCK_PRODUCTS,
  MOCK_PURCHASES,
  MOCK_RECEIVABLES,
  MOCK_REPORTS,
  MOCK_SALES,
  MOCK_STOCK_MOVEMENTS,
  MOCK_USERS,
  MOCK_WAREHOUSES,
} from './seed';

type Id = string | number;
export type Row = { id: Id; [key: string]: unknown };

/** Bump when the seed changes shape so stale browser copies are replaced. */
const STORAGE_KEY = 'accplan:demo-db:v2';
export const DEMO_DB_EVENT = 'accplan:demo-db-changed';

function seedTables() {
  return {
    users: MOCK_USERS,
    businesses: MOCK_BUSINESSES,
    businessUsers: MOCK_BUSINESS_USERS,
    products: MOCK_PRODUCTS,
    sales: MOCK_SALES,
    purchases: MOCK_PURCHASES,
    categories: MOCK_CATEGORIES,
    contacts: MOCK_CONTACTS,
    warehouses: MOCK_WAREHOUSES,
    accounts: MOCK_ACCOUNTS,
    journalEntries: MOCK_JOURNAL_ENTRIES,
    fiscalYears: MOCK_FISCAL_YEARS,
    notifications: MOCK_NOTIFICATIONS,
    receivables: MOCK_RECEIVABLES,
    payables: MOCK_PAYABLES,
    stockMovements: MOCK_STOCK_MOVEMENTS,
    ownerApplications: MOCK_OWNER_APPLICATIONS,
    reports: MOCK_REPORTS,
  };
}

type Tables = ReturnType<typeof seedTables>;
export type TableName = keyof Tables;
type RowOf<T extends TableName> = Tables[T][number];

/** Extra per-table state that is not a seed record (e.g. demo passwords). */
type Meta = { passwords: Record<string, string> };

type State = { tables: Tables; meta: Meta };

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
const isBrowser = () => typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

let state: State | null = null;

function freshState(): State {
  return { tables: clone(seedTables()), meta: { passwords: {} } };
}

function load(): State {
  if (state) return state;
  if (!isBrowser()) {
    state = freshState();
    return state;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<State>;
      const seeded = freshState();
      // Merge so tables added to the seed later still appear for existing visitors.
      state = {
        tables: { ...seeded.tables, ...(parsed.tables ?? {}) } as Tables,
        meta: { ...seeded.meta, ...(parsed.meta ?? {}) },
      };
      return state;
    }
  } catch {
    // Corrupt storage: fall through to a fresh seed.
  }
  state = freshState();
  persist();
  return state;
}

function persist() {
  if (!isBrowser() || !state) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new Event(DEMO_DB_EVENT));
  } catch {
    // Storage full or blocked (private mode): keep working in memory.
  }
}

const sameId = (a: unknown, b: unknown) => String(a) === String(b);

function nextId(rows: Row[]): number {
  return rows.reduce((max, row) => {
    const n = Number(row.id);
    return Number.isFinite(n) && n > max ? n : max;
  }, 0) + 1;
}

/** Typed access to one table. Reads return copies, so callers cannot mutate the store by accident. */
export function table<T extends TableName>(name: T) {
  type R = RowOf<T>;
  const rows = () => load().tables[name] as unknown as R[];

  return {
    all(): R[] {
      return clone(rows());
    },
    where(predicate: (row: R) => boolean): R[] {
      return clone(rows().filter(predicate));
    },
    byBusiness(businessId?: Id | null): R[] {
      if (businessId === undefined || businessId === null || businessId === '') return this.all();
      return this.where((row) => sameId((row as { business_id?: Id }).business_id, businessId));
    },
    find(id: Id): R | undefined {
      const row = rows().find((r) => sameId((r as Row).id, id));
      return row ? clone(row) : undefined;
    },
    get(id: Id, label = 'Record'): R {
      const row = this.find(id);
      if (!row) throw notFound(`${label} not found`);
      return row;
    },
    insert(values: Partial<R> & Record<string, unknown>): R {
      const list = rows() as unknown as Row[];
      const row = { ...values, id: values.id ?? nextId(list) } as unknown as Row;
      list.push(row);
      persist();
      return clone(row) as unknown as R;
    },
    update(id: Id, patch: Partial<R> & Record<string, unknown>, label = 'Record'): R {
      const list = rows() as unknown as Row[];
      const index = list.findIndex((r) => sameId(r.id, id));
      if (index < 0) throw notFound(`${label} not found`);
      list[index] = { ...list[index], ...patch, id: list[index].id };
      persist();
      return clone(list[index]) as unknown as R;
    },
    remove(id: Id): void {
      const list = rows() as unknown as Row[];
      const index = list.findIndex((r) => sameId(r.id, id));
      if (index >= 0) {
        list.splice(index, 1);
        persist();
      }
    },
  };
}

export function getDemoPassword(email: string): string | undefined {
  return load().meta.passwords[email.toLowerCase()];
}

export function setDemoPassword(email: string, password: string) {
  load().meta.passwords[email.toLowerCase()] = password;
  persist();
}

/** Wipe every change made in this browser and restore the original seed. */
export function resetDemoData() {
  state = freshState();
  persist();
}

export type DemoError = Error & { status: number; body: string };

export function demoError(message: string, status = 400): DemoError {
  return Object.assign(new Error(message), { status, body: message });
}

export function notFound(message = 'Not found'): DemoError {
  return demoError(message, 404);
}

/** Small artificial delay so loading states are visible, as they would be against a real API. */
export function latency(ms = 180): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const nowIso = () => new Date().toISOString();
export const today = () => new Date().toISOString().slice(0, 10);
