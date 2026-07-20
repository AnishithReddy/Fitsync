import { ThemePalette } from '@angular/material/core';

export interface ConfirmDialogOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmColor?: ThemePalette;
  icon?: string;
}
