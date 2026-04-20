import { z } from 'zod';

// Use string for amount to avoid floating-point precision issues.
// We store as integer paise (100ths) internally and convert on I/O.
export const CreateExpenseSchema = z.object({
  amount: z
    .number({ required_error: 'amount is required' })
    .positive('amount must be positive')
    .multipleOf(0.01, 'amount must have at most 2 decimal places'),
  category: z
    .string({ required_error: 'category is required' })
    .trim()
    .min(1, 'category cannot be empty')
    .max(100),
  description: z
    .string({ required_error: 'description is required' })
    .trim()
    .min(1, 'description cannot be empty')
    .max(500),
  date: z
    .string({ required_error: 'date is required' })
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be in YYYY-MM-DD format'),
  // Optional client-supplied idempotency key to prevent duplicate submissions
  idempotencyKey: z.string().trim().max(128).optional(),
});

export type CreateExpenseInput = z.infer<typeof CreateExpenseSchema>;

export interface Expense {
  id: string;
  /** Stored as integer paise to avoid floating-point issues */
  amountPaise: number;
  /** Returned as a decimal string with exactly 2 decimal places */
  amount: string;
  category: string;
  description: string;
  /** ISO date string YYYY-MM-DD */
  date: string;
  /** ISO timestamp */
  createdAt: string;
}

export const GetExpensesQuerySchema = z.object({
  category: z.string().trim().optional(),
  sort: z.enum(['date_desc']).optional(),
});

export type GetExpensesQuery = z.infer<typeof GetExpensesQuerySchema>;
