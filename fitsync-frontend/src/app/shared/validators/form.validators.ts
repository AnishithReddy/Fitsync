import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const matchFieldsValidator = (primaryField: string, confirmField: string, errorKey = 'fieldMismatch'): ValidatorFn => {
  return (control: AbstractControl): ValidationErrors | null => {
    const primary = control.get(primaryField)?.value as string | undefined;
    const confirm = control.get(confirmField)?.value as string | undefined;

    if (!primary || !confirm) {
      return null;
    }

    return primary === confirm ? null : { [errorKey]: true };
  };
};

export const strongPasswordValidator = (minLength = 8): ValidatorFn => {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = (control.value as string | undefined)?.trim() ?? '';
    if (!value) {
      return null;
    }

    if (value.length < minLength) {
      return { weakPassword: true };
    }

    const hasUpper = /[A-Z]/.test(value);
    const hasLower = /[a-z]/.test(value);
    const hasNumber = /[0-9]/.test(value);
    const hasSymbol = /[^A-Za-z0-9]/.test(value);

    return hasUpper && hasLower && hasNumber && hasSymbol ? null : { weakPassword: true };
  };
};

export const noPastDateValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value = control.value as Date | string | null | undefined;
  if (!value) {
    return null;
  }

  const parsed = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return { invalidDate: true };
  }

  const selected = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate()).getTime();
  const today = new Date();
  const current = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();

  return selected < current ? { pastDate: true } : null;
};
