import { Routes } from '@angular/router';

export const BOOKINGS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./bookings.component').then((m) => m.BookingsComponent),
  },
  {
    path: 'create',
    loadComponent: () => import('./booking-form.component').then((m) => m.BookingFormComponent),
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./booking-form.component').then((m) => m.BookingFormComponent),
  },
  {
    path: ':id',
    loadComponent: () => import('./booking-details.component').then((m) => m.BookingDetailsComponent),
  },
];
