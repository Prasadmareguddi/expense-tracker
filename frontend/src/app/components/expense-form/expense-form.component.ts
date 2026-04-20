import { Component, inject, output } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ExpenseService } from '../../services/expense.service';
import { Expense, EXPENSE_CATEGORIES } from '../../models/expense.model';
import { v4 as uuidv4 } from 'uuid';

@Component({
  selector: 'app-expense-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './expense-form.component.html',
  styleUrl: './expense-form.component.scss',
})
export class ExpenseFormComponent {
  readonly expenseCreated = output<Expense>();

  readonly categories = EXPENSE_CATEGORIES;
  readonly today = new Date().toISOString().split('T')[0];

  private readonly fb = inject(FormBuilder);
  private readonly expenseService = inject(ExpenseService);

  isSubmitting = false;
  submitError: string | null = null;
  submitSuccess = false;

  form: FormGroup = this.fb.group({
    amount: [
      null,
      [Validators.required, Validators.min(0.01), this.maxTwoDecimalsValidator],
    ],
    category: ['', Validators.required],
    description: ['', [Validators.required, Validators.maxLength(500)]],
    date: [this.today, Validators.required],
  });

  private maxTwoDecimalsValidator(control: AbstractControl) {
    const value: number = control.value;
    if (value == null) return null;
    // Check for more than 2 decimal places
    if (!/^\d+(\.\d{1,2})?$/.test(String(value))) {
      return { maxTwoDecimals: true };
    }
    return null;
  }

  get f() {
    return this.form.controls;
  }

  getFieldError(field: string): string | null {
    const control = this.form.get(field);
    if (!control || !control.invalid || !control.touched) return null;

    if (control.errors?.['required']) return `${field} is required.`;
    if (control.errors?.['min']) return `Amount must be greater than 0.`;
    if (control.errors?.['maxTwoDecimals']) return `Amount can have at most 2 decimal places.`;
    if (control.errors?.['maxlength']) return `Description is too long (max 500 characters).`;

    return 'Invalid value.';
  }

  onSubmit(): void {
    if (this.form.invalid || this.isSubmitting) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.submitError = null;
    this.submitSuccess = false;

    const { amount, category, description, date } = this.form.value;

    this.expenseService
      .createExpense({
        amount: parseFloat(amount),
        category,
        description: description.trim(),
        date,
        // Unique key per submission so retries/double-clicks are idempotent
        idempotencyKey: uuidv4(),
      })
      .subscribe({
        next: (expense) => {
          this.isSubmitting = false;
          this.submitSuccess = true;
          this.expenseCreated.emit(expense);
          this.resetForm();
          setTimeout(() => (this.submitSuccess = false), 3000);
        },
        error: (err: Error) => {
          this.isSubmitting = false;
          this.submitError = err.message;
        },
      });
  }

  private resetForm(): void {
    this.form.reset({ date: this.today, category: '', amount: null, description: '' });
    this.form.markAsPristine();
    this.form.markAsUntouched();
  }
}
