import { CommonModule } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';

import { ChangePasswordFormValue, UserProfile } from '../../models/profile.model';
import { matchFieldsValidator, strongPasswordValidator } from '../../shared/validators/form.validators';
import { AuthService } from '../../services/auth.service';
import { ProfileService } from '../../services/profile.service';
import { SnackbarService } from '../../services/snackbar.service';
import { MATERIAL_IMPORTS } from '../../shared/material/material.imports';
import { ErrorStateComponent } from '../../shared/ui-state/error-state.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ErrorStateComponent, ...MATERIAL_IMPORTS],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css',
})
export class ProfileComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly profileService = inject(ProfileService);
  private readonly authService = inject(AuthService);
  private readonly snackbar = inject(SnackbarService);
  private readonly destroyRef = inject(DestroyRef);

  readonly profile = signal<UserProfile | null>(null);
  readonly loadError = signal<string | null>(null);
  readonly isLoadingProfile = signal<boolean>(true);
  readonly isSavingProfile = signal<boolean>(false);
  readonly isChangingPassword = signal<boolean>(false);
  readonly isUploadingAvatar = signal<boolean>(false);

  readonly profileForm = this.formBuilder.nonNullable.group({
    username: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    firstName: ['', [Validators.maxLength(40)]],
    lastName: ['', [Validators.maxLength(40)]],
    phoneNumber: ['', [Validators.pattern(/^[0-9+\-\s()]*$/), Validators.maxLength(20)]],
  });

  readonly passwordForm = this.formBuilder.nonNullable.group(
    {
      currentPassword: ['', [Validators.required, Validators.minLength(6)]],
      newPassword: ['', [Validators.required, Validators.minLength(8), strongPasswordValidator(8)]],
      confirmPassword: ['', [Validators.required, Validators.minLength(8)]],
    },
    { validators: matchFieldsValidator('newPassword', 'confirmPassword', 'passwordMismatch') },
  );

  readonly displayName = computed(() => {
    const profile = this.profile();
    if (!profile) {
      return 'FitSync User';
    }

    const composed = `${profile.firstName ?? ''} ${profile.lastName ?? ''}`.trim();
    return composed || profile.username;
  });

  readonly avatarInitials = computed(() => {
    const profile = this.profile();
    if (!profile) {
      return 'FS';
    }

    const first = profile.firstName?.trim().charAt(0) ?? '';
    const last = profile.lastName?.trim().charAt(0) ?? '';
    const initials = `${first}${last}`.toUpperCase();

    if (initials) {
      return initials;
    }

    return profile.username.trim().slice(0, 2).toUpperCase() || 'FS';
  });

  constructor() {
    this.loadProfile();
  }

  loadProfile(): void {
    const cached = this.profileService.getCachedProfile();
    if (cached) {
      this.profile.set(cached);
      this.patchProfileForm(cached);
      this.isLoadingProfile.set(false);
    } else {
      this.isLoadingProfile.set(true);
    }

    this.loadError.set(null);
    this.profileService
      .getProfile()
      .pipe(
        finalize(() => this.isLoadingProfile.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (profile) => {
          this.profile.set(profile);
          this.patchProfileForm(profile);
        },
        error: (error: Error) => {
          if (this.profile()) {
            this.snackbar.warning('Showing cached profile data. Live refresh failed.');
            return;
          }

          this.loadError.set(error.message);
        },
      });
  }

  saveProfile(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.isSavingProfile.set(true);
    this.profileService
      .updateProfile(this.profileForm.getRawValue())
      .pipe(
        finalize(() => this.isSavingProfile.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (updatedProfile) => {
          this.profile.set(updatedProfile);
          this.patchProfileForm(updatedProfile);
          this.authService.updateUserIdentity({
            username: updatedProfile.username,
            role: updatedProfile.role,
          });
          this.snackbar.success('Profile updated successfully.');
        },
        error: (error: Error) => {
          this.snackbar.error(error.message);
        },
      });
  }

  submitPasswordChange(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    const value = this.passwordForm.getRawValue() as ChangePasswordFormValue;

    this.isChangingPassword.set(true);
    this.profileService
      .changePassword({
        currentPassword: value.currentPassword,
        newPassword: value.newPassword,
      })
      .pipe(
        finalize(() => this.isChangingPassword.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => {
          this.passwordForm.reset();
          this.snackbar.success('Password changed successfully.');
        },
        error: (error: Error) => {
          this.snackbar.error(error.message);
        },
      });
  }

  uploadAvatar(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    const maxSizeBytes = 4 * 1024 * 1024;
    if (!file.type.startsWith('image/')) {
      this.snackbar.warning('Please select a valid image file.');
      input.value = '';
      return;
    }

    if (file.size > maxSizeBytes) {
      this.snackbar.warning('Avatar file size must be less than 4 MB.');
      input.value = '';
      return;
    }

    this.isUploadingAvatar.set(true);
    this.profileService
      .uploadAvatar(file)
      .pipe(
        finalize(() => {
          this.isUploadingAvatar.set(false);
          input.value = '';
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (response) => {
          const currentProfile = this.profile();
          if (currentProfile) {
            this.profile.set({
              ...currentProfile,
              avatarUrl: response.url,
            });
          }

          this.snackbar.success(response.message?.trim() || 'Avatar updated successfully.');
        },
        error: (error: Error) => {
          this.snackbar.error(error.message);
        },
      });
  }

  hasPasswordMismatch(): boolean {
    return this.passwordForm.hasError('passwordMismatch') && this.passwordForm.touched;
  }

  private patchProfileForm(profile: UserProfile): void {
    this.profileForm.patchValue({
      username: profile.username,
      email: profile.email,
      firstName: profile.firstName ?? '',
      lastName: profile.lastName ?? '',
      phoneNumber: profile.phoneNumber ?? '',
    });
  }
}
