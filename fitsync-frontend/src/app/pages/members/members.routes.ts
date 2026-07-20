import { Routes } from '@angular/router';

export const MEMBERS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./members.component').then((m) => m.MembersComponent),
  },
  {
    path: ':id',
    loadComponent: () => import('./member-details.component').then((m) => m.MemberDetailsComponent),
  },
];
