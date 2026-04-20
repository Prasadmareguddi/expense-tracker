import {
  Component,
  Input,
  OnChanges,
  SimpleChanges,
  inject,
  OnInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExpenseService } from '../../services/expense.service';
import { Expense, EXPENSE_CATEGORIES } from '../../models/expense.model';

@Component({
  selector: 'app-expense-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './expense-list.component.html',
  styleUrl: './expense-list.component.scss',
})
export class ExpenseListComponent implements OnInit, OnChanges {
  /** When a new expense is added by the form, parent passes it here to trigger a reload */
  @Input() refreshTrigger: Expense | null = null;

  readonly categories = EXPENSE_CATEGORIES;

  private readonly expenseService = inject(ExpenseService);

  expenses: Expense[] = [];
  isLoading = false;
  loadError: string | null = null;

  selectedCategory = '';
  sortByDate = true; // always date_desc by default

  get filteredExpenses(): Expense[] {
    return this.expenses;
  }

  get total(): string {
    const sum = this.expenses.reduce((acc, e) => acc + parseFloat(e.amount), 0);
    return sum.toFixed(2);
  }

  ngOnInit(): void {
    this.loadExpenses();
  }

  ngOnChanges(changes: SimpleChanges): void {
    // Reload when parent signals a new expense was created
    if (changes['refreshTrigger'] && changes['refreshTrigger'].currentValue) {
      this.loadExpenses();
    }
  }

  onFilterChange(): void {
    this.loadExpenses();
  }

  loadExpenses(): void {
    this.isLoading = true;
    this.loadError = null;

    this.expenseService
      .getExpenses({
        category: this.selectedCategory || undefined,
        sort: this.sortByDate ? 'date_desc' : undefined,
      })
      .subscribe({
        next: (data) => {
          this.expenses = data;
          this.isLoading = false;
        },
        error: (err: Error) => {
          this.loadError = err.message;
          this.isLoading = false;
        },
      });
  }

  formatDate(dateStr: string): string {
    const [year, month, day] = dateStr.split('-');
    const date = new Date(Number(year), Number(month) - 1, Number(day));
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  trackById(_index: number, expense: Expense): string {
    return expense.id;
  }
}
