import { inject, Injectable } from '@angular/core';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';

@Injectable({
  providedIn: 'root',
})
export class SnackbarService {
  private readonly snackBar = inject(MatSnackBar);

  success(message: string, action = 'Dismiss'): void {
    this.open(message, action, ['success-snackbar']);
  }

  error(message: string, action = 'Dismiss'): void {
    this.open(message, action, ['error-snackbar']);
  }

  warning(message: string, action = 'Dismiss'): void {
    this.open(message, action, ['warning-snackbar']);
  }

  info(message: string, action = 'Dismiss'): void {
    this.open(message, action, ['info-snackbar']);
  }

  private open(message: string, action: string, panelClass: string[]): void {
    const config: MatSnackBarConfig = {
      duration: 4200,
      horizontalPosition: 'right',
      verticalPosition: 'top',
      panelClass,
    };

    this.snackBar.open(message, action, config);
  }
}
