import { Router, Request, Response, NextFunction } from 'express';
import { CreateExpenseSchema, GetExpensesQuerySchema } from '../models/expense.model';
import { createExpense, listExpenses } from '../services/expense.service';
import { ZodError } from 'zod';

const router = Router();

/**
 * POST /expenses
 * Creates a new expense. Idempotent when `idempotencyKey` is provided in the body.
 */
router.post('/', (req: Request, res: Response, next: NextFunction): void => {
  try {
    const input = CreateExpenseSchema.parse(req.body);
    const { expense, created } = createExpense(input);

    res.status(created ? 201 : 200).json({ data: expense });
  } catch (err) {
    if (err instanceof ZodError) {
      res.status(422).json({
        error: 'Validation failed',
        details: err.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
      });
      return;
    }
    next(err);
  }
});

/**
 * GET /expenses
 * Returns expenses, optionally filtered by `category` and sorted by `sort=date_desc`.
 */
router.get('/', (req: Request, res: Response, next: NextFunction): void => {
  try {
    const query = GetExpensesQuerySchema.parse(req.query);
    const expenses = listExpenses(query);
    res.json({ data: expenses });
  } catch (err) {
    if (err instanceof ZodError) {
      res.status(422).json({
        error: 'Invalid query parameters',
        details: err.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
      });
      return;
    }
    next(err);
  }
});

export default router;
