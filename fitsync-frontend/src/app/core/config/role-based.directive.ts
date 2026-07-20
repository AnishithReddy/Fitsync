import { Directive, Input, TemplateRef, ViewContainerRef, effect, inject } from '@angular/core';
import { Role } from '../../models/role.model';
import { RoleService } from '../../services/role.service';

abstract class BaseRoleDirective {
  protected readonly templateRef = inject(TemplateRef<unknown>);
  protected readonly viewContainer = inject(ViewContainerRef);
  protected readonly roleService = inject(RoleService);
  private hasView = false;
  private currentRoles: Role[] = [];

  constructor() {
    effect(() => {
      this.roleService.userRole();
      this.render();
    });
  }

  protected setRoles(roles: Role | Role[]): void {
    this.currentRoles = Array.isArray(roles) ? roles : [roles];
    this.render();
  }

  protected getRoles(): Role[] {
    return this.currentRoles;
  }

  protected abstract shouldShow(): boolean;

  private render(): void {
    const show = this.shouldShow();

    if (show && !this.hasView) {
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.hasView = true;
      return;
    }

    if (!show && this.hasView) {
      this.viewContainer.clear();
      this.hasView = false;
    }
  }
}

@Directive({
  selector: '[appIfRole]',
  standalone: true,
})
export class IfRoleDirective extends BaseRoleDirective {
  @Input() set appIfRole(roles: Role | Role[]) {
    this.setRoles(roles);
  }

  protected override shouldShow(): boolean {
    const roles = this.getRoles();
    return roles.length > 0 && this.roleService.hasAnyRole(...roles);
  }
}

@Directive({
  selector: '[appIfNotRole]',
  standalone: true,
})
export class IfNotRoleDirective extends BaseRoleDirective {
  @Input() set appIfNotRole(roles: Role | Role[]) {
    this.setRoles(roles);
  }

  protected override shouldShow(): boolean {
    const roles = this.getRoles();
    return roles.length > 0 && !this.roleService.hasAnyRole(...roles);
  }
}

@Directive({
  selector: '[appIfAllRoles]',
  standalone: true,
})
export class IfAllRolesDirective extends BaseRoleDirective {
  @Input() set appIfAllRoles(roles: Role | Role[]) {
    this.setRoles(roles);
  }

  protected override shouldShow(): boolean {
    const roles = this.getRoles();
    return roles.length > 0 && this.roleService.hasAllRoles(...roles);
  }
}
