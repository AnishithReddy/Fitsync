import { Routes } from '@angular/router';

import { authGuard, authMatchGuard, publicOnlyGuard } from './guards/auth.guard';
import { adminCanMatchGuard, adminGuard, memberCanMatchGuard, memberGuard, staffCanMatchGuard, staffGuard } from './guards/role.guard';
import { DashboardShellComponent } from './layouts/dashboard-shell/dashboard-shell.component';

export const routes: Routes = [
  {
    path: 'login',
    canMatch: [publicOnlyGuard],
    title: 'Login | FitSync',
    data: {
      preload: false,
      description: 'Sign in to FitSync and manage gym operations securely.',
    },
    loadChildren: () => import('./pages/auth/login/login.routes').then((m) => m.LOGIN_ROUTES),
  },
  {
    path: 'register',
    canMatch: [publicOnlyGuard],
    title: 'Register | FitSync',
    data: {
      preload: false,
      description: 'Create a FitSync account to access gym management features.',
    },
    loadChildren: () => import('./pages/auth/register/register.routes').then((m) => m.REGISTER_ROUTES),
  },
  {
    path: 'forbidden',
    title: 'Forbidden | FitSync',
    data: {
      preload: false,
      description: 'Access denied in FitSync.',
    },
    loadChildren: () => import('./pages/errors/forbidden/forbidden.routes').then((m) => m.FORBIDDEN_ROUTES),
  },
  {
    path: 'not-found',
    title: 'Not Found | FitSync',
    data: {
      preload: false,
      description: 'Requested FitSync page not found.',
    },
    loadChildren: () => import('./pages/errors/not-found/not-found.routes').then((m) => m.NOT_FOUND_ROUTES),
  },
  {
    path: '',
    component: DashboardShellComponent,
    canMatch: [authMatchGuard],
    canActivate: [authGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard',
      },
      {
        path: 'dashboard',
        title: 'Dashboard | FitSync',
        canMatch: [memberCanMatchGuard],
        canActivate: [memberGuard],
        data: {
          preload: true,
          description: 'FitSync admin dashboard with gym performance and activity overview.',
        },
        loadChildren: () => import('./pages/dashboard/dashboard.routes').then((m) => m.DASHBOARD_ROUTES),
      },
      {
        path: 'members',
        title: 'Members | FitSync',
        canMatch: [staffCanMatchGuard],
        canActivate: [staffGuard],
        data: {
          preload: true,
          description: 'Manage gym members, memberships, and member details in FitSync.',
        },
        loadChildren: () => import('./pages/members/members.routes').then((m) => m.MEMBERS_ROUTES),
      },
      {
        path: 'equipment',
        title: 'Equipment | FitSync',
        canMatch: [adminCanMatchGuard],
        canActivate: [adminGuard],
        data: {
          preload: false,
          description: 'Track and manage gym equipment inventory and maintenance.',
        },
        loadChildren: () => import('./pages/equipment/equipment.routes').then((m) => m.EQUIPMENT_ROUTES),
      },
      {
        path: 'bookings',
        title: 'Bookings | FitSync',
        canMatch: [memberCanMatchGuard],
        canActivate: [memberGuard],
        data: {
          preload: true,
          description: 'Create and manage booking schedules for members and equipment.',
        },
        loadChildren: () => import('./pages/bookings/bookings.routes').then((m) => m.BOOKINGS_ROUTES),
      },
      {
        path: 'profile',
        title: 'Profile | FitSync',
        canMatch: [memberCanMatchGuard],
        canActivate: [memberGuard],
        data: {
          preload: false,
          description: 'Manage account profile, security settings, and preferences in FitSync.',
        },
        loadChildren: () => import('./pages/profile/profile.routes').then((m) => m.PROFILE_ROUTES),
      },
      {
        path: '**',
        redirectTo: '/not-found',
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'not-found',
  },
];
