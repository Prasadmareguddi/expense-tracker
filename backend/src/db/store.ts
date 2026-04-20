import fs from 'fs';
import path from 'path';
import { Expense } from '../models/expense.model';

const DB_PATH = process.env.DB_PATH ?? path.resolve(__dirname, '../../data/expenses.json');

interface Store {
  expenses: Expense[];
  /** Maps idempotencyKey → expense id so duplicate POSTs return the same record */
  idempotencyIndex: Record<string, string>;
}

function ensureFile(): void {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const empty: Store = { expenses: [], idempotencyIndex: {} };
    fs.writeFileSync(DB_PATH, JSON.stringify(empty, null, 2), 'utf-8');
  }
}

function read(): Store {
  ensureFile();
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw) as Store;
}

function write(store: Store): void {
  ensureFile();
  fs.writeFileSync(DB_PATH, JSON.stringify(store, null, 2), 'utf-8');
}

export function getAllExpenses(): Expense[] {
  return read().expenses;
}

export function findByIdempotencyKey(key: string): Expense | undefined {
  const store = read();
  const id = store.idempotencyIndex[key];
  if (!id) return undefined;
  return store.expenses.find((e) => e.id === id);
}

export function insertExpense(expense: Expense, idempotencyKey?: string): Expense {
  const store = read();
  store.expenses.push(expense);
  if (idempotencyKey) {
    store.idempotencyIndex[idempotencyKey] = expense.id;
  }
  write(store);
  return expense;
}
