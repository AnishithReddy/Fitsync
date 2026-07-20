import { CanActivateFn, CanMatchFn, Router, UrlTree } from '@angular/router';
import { inject } from '@angular/core';

import { AuthService } from '../services/auth.service';

const toLogin = (router: Router, attemptedUrl?: string): UrlTree =>
  router.createUrlTree(['/login'], {
    queryParams: attemptedUrl && attemptedUrl !== '/' ? { returnUrl: attemptedUrl } : undefined,
  });

export const authGuard: CanActivateFn = (_route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.isAuthenticated() ? true : toLogin(router, state.url);
};

export const authMatchGuard: CanMatchFn = (_route, segments) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  const attemptedUrl = `/${segments.map((segment) => segment.path).join('/')}`;
  return toLogin(router, attemptedUrl);
};

export const publicOnlyGuard: CanMatchFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.isAuthenticated() ? router.createUrlTree(['/dashboard']) : true;
};
