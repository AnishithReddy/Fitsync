import { BreakpointObserver } from '@angular/cdk/layout';
import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterOutlet } from '@angular/router';
import { map } from 'rxjs';

import { getNavItemsForRole } from '../../core/config/role-navigation.config';
import { MATERIAL_IMPORTS } from '../../shared/material/material.imports';
import { RoleService } from '../../services/role.service';
import { FooterComponent } from '../footer/footer.component';
import { NavbarComponent } from '../navbar/navbar.component';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-dashboard-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, NavbarComponent, SidebarComponent, FooterComponent, ...MATERIAL_IMPORTS],
  templateUrl: './dashboard-shell.component.html',
  styleUrl: './dashboard-shell.component.css',
})
export class DashboardShellComponent {
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly roleService = inject(RoleService);

  readonly navItems = computed(() => getNavItemsForRole(this.roleService.userRole()));
  readonly isHandset = toSignal(
    this.breakpointObserver.observe('(max-width: 991.98px)').pipe(map((state) => state.matches)),
    { initialValue: false },
  );
  readonly sidebarOpened = signal<boolean>(true);

  constructor() {
    effect(() => {
      if (this.isHandset()) {
        this.sidebarOpened.set(false);
      } else {
        this.sidebarOpened.set(true);
      }
    });
  }

  toggleSidebar(): void {
    this.sidebarOpened.update((state) => !state);
  }

  closeSidebarOnMobile(): void {
    if (this.isHandset()) {
      this.sidebarOpened.set(false);
    }
  }
}
