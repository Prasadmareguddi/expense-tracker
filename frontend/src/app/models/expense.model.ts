export interface Expense {
  id: string;
  amount: string;       // decimal string e.g. "123.45"
  category: string;
  description: string;
  date: string;         // YYYY-MM-DD
  createdAt: string;    // ISO timestamp
}

export interface CreateExpensePayload {
  amount: number;
  category: string;
  description: string;
  date: string;
  idempotencyKey: string;
}

export interface GetExpensesParams {
  category?: string;
  sort?: 'date_desc';
}

export interface ApiResponse<T> {
  data: T;
}

export interface ApiError {
  error: string;
  details?: { field: string; message: string }[];
}

export const EXPENSE_CATEGORIES = [
  'Food & Dining',
  'Transport',
  'Shopping',
  'Entertainment',
  'Health',
  'Utilities',
  'Rent',
  'Education',
  'Travel',
  'Other',
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];
