import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { MATERIAL_IMPORTS } from '../../../shared/material/material.imports';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-forbidden',
  standalone: true,
  imports: [CommonModule, RouterLink, ...MATERIAL_IMPORTS],
  templateUrl: './forbidden.component.html',
  styleUrl: './forbidden.component.css',
})
export class ForbiddenComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly actionLabel = computed<string>(() => (this.authService.isAuthenticated() ? 'Back to Dashboard' : 'Go to Login'));

  onPrimaryAction(): void {
    if (this.authService.isAuthenticated()) {
      void this.router.navigate(['/dashboard']);
      return;
    }

    void this.router.navigate(['/login']);
  }
}
