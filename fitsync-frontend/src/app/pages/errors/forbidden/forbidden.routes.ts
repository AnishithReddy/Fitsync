import { Routes } from '@angular/router';

export const FORBIDDEN_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./forbidden.component').then((m) => m.ForbiddenComponent),
  },
];
