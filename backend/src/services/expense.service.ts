import { v4 as uuidv4 } from 'uuid';
import { getAllExpenses, findByIdempotencyKey, insertExpense } from '../db/store';
import { CreateExpenseInput, Expense, GetExpensesQuery } from '../models/expense.model';

/** Convert decimal amount (e.g. 123.45) → integer paise (12345) */
function toPaise(amount: number): number {
  return Math.round(amount * 100);
}

/** Convert integer paise → formatted decimal string "123.45" */
function fromPaise(paise: number): string {
  return (paise / 100).toFixed(2);
}

export function createExpense(input: CreateExpenseInput): { expense: Expense; created: boolean } {
  // Idempotency: if this key was already used, return the existing record
  if (input.idempotencyKey) {
    const existing = findByIdempotencyKey(input.idempotencyKey);
    if (existing) {
      return { expense: existing, created: false };
    }
  }

  const paise = toPaise(input.amount);
  const expense: Expense = {
    id: uuidv4(),
    amountPaise: paise,
    amount: fromPaise(paise),
    category: input.category,
    description: input.description,
    date: input.date,
    createdAt: new Date().toISOString(),
  };

  insertExpense(expense, input.idempotencyKey);
  return { expense, created: true };
}

export function listExpenses(query: GetExpensesQuery): Expense[] {
  let expenses = getAllExpenses();

  if (query.category) {
    const cat = query.category.toLowerCase();
    expenses = expenses.filter((e) => e.category.toLowerCase() === cat);
  }

  if (query.sort === 'date_desc') {
    expenses = [...expenses].sort((a, b) => {
      // Primary: date descending; secondary: createdAt descending (stable for same-day)
      const dateDiff = b.date.localeCompare(a.date);
      if (dateDiff !== 0) return dateDiff;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }

  return expenses;
}
