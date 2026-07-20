import { HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';

export abstract class BaseApiService {
  protected withFallback<T>(
    urls: readonly string[],
    execute: (url: string) => Observable<T>,
    index = 0,
  ): Observable<T> {
    return execute(urls[index]).pipe(
      catchError((error: unknown) => {
        if (this.shouldFallback(error) && index < urls.length - 1) {
          return this.withFallback(urls, execute, index + 1);
        }
        return throwError(() => this.toError(error, 'API request failed'));
      }),
    );
  }

  protected toError(error: unknown, fallbackMessage: string): Error {
    if (error instanceof HttpErrorResponse) {
      const serviceMessage =
        typeof error.error === 'object' && error.error !== null
          ? String((error.error as { message?: string }).message ?? '')
          : '';
      return new Error(serviceMessage || error.message || fallbackMessage);
    }

    if (error instanceof Error) {
      return error;
    }

    return new Error(fallbackMessage);
  }

  protected handleError(error: unknown, fallbackMessage: string): Observable<never> {
    return throwError(() => this.toError(error, fallbackMessage));
  }

  private shouldFallback(error: unknown): boolean {
    if (!(error instanceof HttpErrorResponse)) {
      return false;
    }

    return error.status === 0 || error.status === 404 || error.status === 405 || error.status === 501;
  }
}
