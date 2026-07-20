import { CanActivateFn, CanMatchFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { Role } from '../models/role.model';
import { RoleService } from '../services/role.service';

export const createRoleGuard = (requiredRoles: Role[]): CanActivateFn => {
  return (_route, _state) => {
    const roleService = inject(RoleService);
    const router = inject(Router);

    if (roleService.canAccessRoute(requiredRoles)) {
      return true;
    }

    return router.createUrlTree(['/forbidden']);
  };
};

export const createRoleCanMatchGuard = (requiredRoles: Role[]): CanMatchFn => {
  return () => {
    const roleService = inject(RoleService);
    const router = inject(Router);

    if (roleService.canAccessRoute(requiredRoles)) {
      return true;
    }

    return router.createUrlTree(['/forbidden']);
  };
};

export const adminGuard: CanActivateFn = createRoleGuard([Role.ADMIN]);
export const adminCanMatchGuard: CanMatchFn = createRoleCanMatchGuard([Role.ADMIN]);

export const staffGuard: CanActivateFn = createRoleGuard([Role.STAFF, Role.ADMIN]);
export const staffCanMatchGuard: CanMatchFn = createRoleCanMatchGuard([Role.STAFF, Role.ADMIN]);

export const memberGuard: CanActivateFn = createRoleGuard([
  Role.USER,
  Role.MEMBER,
  Role.STAFF,
  Role.ADMIN,
]);

export const memberCanMatchGuard: CanMatchFn = createRoleCanMatchGuard([
  Role.USER,
  Role.MEMBER,
  Role.STAFF,
  Role.ADMIN,
]);
