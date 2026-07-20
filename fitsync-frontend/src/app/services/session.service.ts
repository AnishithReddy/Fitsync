import { inject, Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { AuthService } from './auth.service';
import { DialogService } from './dialog.service';

@Injectable({
  providedIn: 'root',
})
export class SessionService {
  private readonly authService = inject(AuthService);
  private readonly dialogService = inject(DialogService);

  confirmAndLogout(): Observable<boolean> {
    return this.dialogService
      .confirm({
        title: 'Sign out from FitSync',
        message: 'You are about to end your current session.',
        confirmText: 'Logout',
        confirmColor: 'warn',
        icon: 'logout',
      })
      .pipe(
        tap((confirmed) => {
          if (confirmed) {
            this.authService.logout();
          }
        }),
      );
  }
}
