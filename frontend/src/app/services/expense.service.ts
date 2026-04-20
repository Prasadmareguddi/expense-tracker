import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import {
  Expense,
  CreateExpensePayload,
  GetExpensesParams,
  ApiResponse,
} from '../models/expense.model';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ExpenseService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/expenses`;

  getExpenses(params: GetExpensesParams = {}): Observable<Expense[]> {
    let httpParams = new HttpParams();
    if (params.category) {
      httpParams = httpParams.set('category', params.category);
    }
    if (params.sort) {
      httpParams = httpParams.set('sort', params.sort);
    }

    return this.http
      .get<ApiResponse<Expense[]>>(this.baseUrl, { params: httpParams })
      .pipe(
        map((res) => res.data),
        catchError(this.handleError)
      );
  }

  createExpense(payload: CreateExpensePayload): Observable<Expense> {
    return this.http
      .post<ApiResponse<Expense>>(this.baseUrl, payload)
      .pipe(
        map((res) => res.data),
        catchError(this.handleError)
      );
  }

  private handleError(err: HttpErrorResponse): Observable<never> {
    const message =
      err.error?.details?.[0]?.message ??
      err.error?.error ??
      'An unexpected error occurred. Please try again.';
    return throwError(() => new Error(message));
  }
}
