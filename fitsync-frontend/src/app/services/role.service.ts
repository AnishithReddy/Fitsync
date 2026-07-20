import { computed, inject, Injectable } from '@angular/core';
import { Role } from '../models/role.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class RoleService {
  private readonly authService = inject(AuthService);

  readonly userRole = computed<Role | null>(() => {
    const identity = this.authService.userIdentity();
    if (!identity?.role) {
      return null;
    }

    const role = identity.role.toUpperCase() as Role;
    return Object.values(Role).includes(role) ? role : null;
  });

  readonly isAdmin = computed<boolean>(() => this.userRole() === Role.ADMIN);

  readonly isStaff = computed<boolean>(() => {
    const role = this.userRole();
    return role === Role.STAFF || role === Role.ADMIN;
  });

  readonly isMember = computed<boolean>(() => this.userRole() === Role.MEMBER);

  hasRole(role: Role): boolean {
    return this.userRole() === role;
  }

  hasAnyRole(...roles: Role[]): boolean {
    const userRole = this.userRole();
    return userRole ? roles.includes(userRole) : false;
  }

  hasAllRoles(...roles: Role[]): boolean {
    const userRole = this.userRole();
    if (!userRole) {
      return false;
    }

    if (userRole === Role.ADMIN) {
      return true;
    }

    return roles.includes(userRole);
  }

  canAccessRoute(requiredRoles: Role[]): boolean {
    return this.hasAnyRole(...requiredRoles);
  }
}
