import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, input, output } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map, startWith } from 'rxjs';

import { NavItem } from '../../models/nav-item.model';
import { SessionService } from '../../services/session.service';
import { MATERIAL_IMPORTS } from '../../shared/material/material.imports';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, ...MATERIAL_IMPORTS],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css',
})
export class SidebarComponent {
  private readonly router = inject(Router);
  private readonly sessionService = inject(SessionService);
  private readonly destroyRef = inject(DestroyRef);

  readonly navItems = input.required<NavItem[]>();
  readonly itemSelected = output<void>();
  readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.router.url),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  isActive(item: NavItem): boolean {
    if (!item.route) {
      return false;
    }

    const activeUrl = this.currentUrl();
    if (item.route === '/dashboard') {
      return activeUrl === '/dashboard';
    }

    return activeUrl.startsWith(item.route);
  }

  onItemClick(item: NavItem): void {
    if (item.action === 'logout') {
      this.sessionService
        .confirmAndLogout()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((confirmed) => {
          if (confirmed) {
            this.itemSelected.emit();
          }
        });
      return;
    }

    if (item.route) {
      void this.router.navigateByUrl(item.route);
      this.itemSelected.emit();
    }
  }
}
