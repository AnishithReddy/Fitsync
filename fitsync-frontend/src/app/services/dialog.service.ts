import { inject, Injectable } from '@angular/core';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { Observable, map } from 'rxjs';

import { ConfirmDialogOptions } from '../models/confirm-dialog.model';
import { ConfirmDialogComponent } from '../shared/dialogs/confirm-dialog/confirm-dialog.component';

@Injectable({
  providedIn: 'root',
})
export class DialogService {
  private readonly dialog = inject(MatDialog);

  confirm(options: ConfirmDialogOptions): Observable<boolean> {
    const config: MatDialogConfig<ConfirmDialogOptions> = {
      data: options,
      disableClose: true,
      autoFocus: false,
      panelClass: 'fitsync-dialog-panel',
    };

    return this.dialog
      .open(ConfirmDialogComponent, config)
      .afterClosed()
      .pipe(map((result) => result === true));
  }
}
