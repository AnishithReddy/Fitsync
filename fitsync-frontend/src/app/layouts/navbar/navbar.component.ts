import { CommonModule } from '@angular/common';
import { Component, DestroyRef, computed, inject, output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';

import { MATERIAL_IMPORTS } from '../../shared/material/material.imports';
import { ROLE_DISPLAY_NAMES } from '../../models/role.model';
import { AuthService } from '../../services/auth.service';
import { RoleService } from '../../services/role.service';
import { SessionService } from '../../services/session.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, ...MATERIAL_IMPORTS],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent {
  private readonly authService = inject(AuthService);
  private readonly roleService = inject(RoleService);
  private readonly sessionService = inject(SessionService);
  private readonly destroyRef = inject(DestroyRef);

  readonly toggleMenu = output<void>();
  readonly identity = computed(() => this.authService.userIdentity());
  readonly userRole = computed(() => this.roleService.userRole());
  readonly roleDisplayName = computed(() => {
    const role = this.userRole();
    return role ? ROLE_DISPLAY_NAMES[role] : '';
  });

  onLogout(): void {
    this.sessionService.confirmAndLogout().pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
  }
}
