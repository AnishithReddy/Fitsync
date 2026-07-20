import { Routes } from '@angular/router';

export const EQUIPMENT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./equipment.component').then((m) => m.EquipmentComponent),
  },
  {
    path: ':id',
    loadComponent: () => import('./equipment-details.component').then((m) => m.EquipmentDetailsComponent),
  },
];
