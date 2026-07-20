import { CommonModule } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize, forkJoin, of } from 'rxjs';

import { BookingEquipmentOption, BookingMemberOption, BookingStatus, SaveBookingRequest } from '../../models/booking.model';
import { BookingService } from '../../services/booking.service';
import { SnackbarService } from '../../services/snackbar.service';
import { MATERIAL_IMPORTS } from '../../shared/material/material.imports';
import { noPastDateValidator } from '../../shared/validators/form.validators';

@Component({
  selector: 'app-booking-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, ...MATERIAL_IMPORTS],
  templateUrl: './booking-form.component.html',
  styleUrl: './booking-form.component.css',
})
export class BookingFormComponent {
  private readonly bookingService = inject(BookingService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder);
  private readonly snackbar = inject(SnackbarService);
  private readonly destroyRef = inject(DestroyRef);

  readonly bookingId = Number(this.route.snapshot.paramMap.get('id'));
  readonly isEditMode = Number.isFinite(this.bookingId) && this.bookingId > 0;

  readonly isLoading = signal(false);
  readonly isSubmitting = signal(false);
  readonly memberOptions = signal<BookingMemberOption[]>([]);
  readonly equipmentOptions = signal<BookingEquipmentOption[]>([]);
  readonly statusOptions: BookingStatus[] = ['SCHEDULED', 'COMPLETED', 'CANCELLED'];

  readonly title = computed(() => (this.isEditMode ? 'Edit Booking' : 'Create Booking'));
  readonly submitLabel = computed(() => (this.isEditMode ? 'Save Changes' : 'Create Booking'));
  readonly minBookingDate = new Date();

  readonly form = this.formBuilder.group({
    memberId: [null as number | null, [Validators.required]],
    equipmentId: [null as number | null, [Validators.required]],
    bookingDate: [null as Date | null, [Validators.required, noPastDateValidator]],
    bookingTime: ['', [Validators.required]],
    status: ['SCHEDULED' as BookingStatus, [Validators.required]],
  });

  constructor() {
    this.loadFormContext();
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const payload = this.toPayload();
    if (!payload) {
      return;
    }

    this.isSubmitting.set(true);
    const request$ = this.isEditMode
      ? this.bookingService.updateBooking(this.bookingId, payload)
      : this.bookingService.createBooking(payload);

    request$
      .pipe(
        finalize(() => this.isSubmitting.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => {
          this.snackbar.success(this.isEditMode ? 'Booking updated successfully.' : 'Booking created successfully.');
          void this.router.navigate(['/bookings']);
        },
        error: (error: Error) => {
          this.snackbar.error(error.message);
        },
      });
  }

  private loadFormContext(): void {
    this.isLoading.set(true);

    const bookingRequest$ = this.isEditMode
      ? this.bookingService.getBookingById(this.bookingId)
      : of(null);

    forkJoin({
      members: this.bookingService.getMemberOptions(),
      equipment: this.bookingService.getEquipmentOptions(),
      booking: bookingRequest$,
    })
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: ({ members, equipment, booking }) => {
          this.memberOptions.set(members);
          this.equipmentOptions.set(equipment);

          if (booking) {
            this.form.patchValue({
              memberId: booking.memberId,
              equipmentId: booking.equipmentId,
              bookingDate: this.toDate(booking.bookingDate),
              bookingTime: booking.bookingTime,
              status: booking.status,
            });
          }
        },
        error: (error: Error) => {
          this.snackbar.error(error.message);
        },
      });
  }

  private toPayload(): SaveBookingRequest | null {
    const value = this.form.getRawValue();
    const memberId = value.memberId;
    const equipmentId = value.equipmentId;
    const bookingDate = value.bookingDate;

    if (!memberId || !equipmentId || !bookingDate) {
      return null;
    }

    return {
      memberId,
      equipmentId,
      bookingDate: this.formatDate(bookingDate),
      bookingTime: value.bookingTime ?? '',
      status: value.status ?? 'SCHEDULED',
    };
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  private toDate(dateText: string): Date | null {
    if (!dateText || !/^\d{4}-\d{2}-\d{2}$/.test(dateText)) {
      return null;
    }

    const [year, month, day] = dateText.split('-').map((value) => Number(value));
    return new Date(year, month - 1, day);
  }
}
