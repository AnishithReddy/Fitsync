import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, retry, throwError, timer } from 'rxjs';

import { BYPASS_GLOBAL_ERROR_HANDLER, BYPASS_RETRY } from '../core/http/http-context-tokens';
import { ApiErrorResponse } from '../models/api-error.model';
import { AuthService } from '../services/auth.service';
import { SnackbarService } from '../services/snackbar.service';

const RETRYABLE_STATUSES = new Set([0, 502, 503, 504]);
const MAX_RETRY_ATTEMPTS = 2;

const isAuthRequest = (url: string): boolean =>
  url.includes('/auth/login') || url.includes('/auth/register');

const extractMessage = (error: HttpErrorResponse): string => {
  const payload = error.error as ApiErrorResponse | string | null;

  if (typeof payload === 'string' && payload.trim()) {
    return payload;
  }

  if (payload && typeof payload === 'object') {
    if (payload.message?.trim()) {
      return payload.message;
    }

    if (payload.error?.trim()) {
      return payload.error;
    }

    if (payload.details?.trim()) {
      return payload.details;
    }
  }

  if (error.message?.trim()) {
    return error.message;
  }

  return 'An unexpected error occurred while processing your request.';
};

const shouldRetryRequest = (error: unknown, requestMethod: string): boolean => {
  if (!(error instanceof HttpErrorResponse)) {
    return false;
  }

  return requestMethod === 'GET' && RETRYABLE_STATUSES.has(error.status);
};

export const apiErrorInterceptor: HttpInterceptorFn = (request, next) => {
  const router = inject(Router);
  const authService = inject(AuthService);
  const snackbar = inject(SnackbarService);

  return next(request).pipe(
    retry({
      count: MAX_RETRY_ATTEMPTS,
      delay: (error, retryIndex) => {
        if (request.context.get(BYPASS_RETRY) || !shouldRetryRequest(error, request.method)) {
          return throwError(() => error);
        }

        return timer(350 * retryIndex);
      },
    }),
    catchError((error: unknown) => {
      if (request.context.get(BYPASS_GLOBAL_ERROR_HANDLER)) {
        return throwError(() => error);
      }

      if (!(error instanceof HttpErrorResponse)) {
        snackbar.error('Unexpected client error. Please try again.');
        return throwError(() => error);
      }

      const message = extractMessage(error);
      const authRequest = isAuthRequest(request.url);

      if (error.status === 0) {
        snackbar.error('Network connection lost. Check your internet and retry.');
        return throwError(() => error);
      }

      if (error.status === 401 && !authRequest) {
        authService.logout(false);

        const currentUrl = router.url;
        const queryParams = currentUrl && currentUrl !== '/login' ? { returnUrl: currentUrl } : undefined;
        void router.navigate(['/login'], { queryParams });

        snackbar.warning('Session expired. Please sign in again.');
        return throwError(() => error);
      }

      if (error.status === 403) {
        if (router.url !== '/forbidden') {
          void router.navigate(['/forbidden']);
        }

        snackbar.error('You do not have permission to access this resource.');
        return throwError(() => error);
      }

      if (!authRequest) {
        if (error.status >= 500) {
          snackbar.error(message || 'Service is temporarily unavailable.');
        } else if (error.status !== 404 && error.status !== 400) {
          snackbar.warning(message);
        }
      }

      return throwError(() => error);
    }),
  );
};
