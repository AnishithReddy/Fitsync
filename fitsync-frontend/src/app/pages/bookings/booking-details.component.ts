import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';

import { Booking, BookingEquipmentOption, BookingMemberOption } from '../../models/booking.model';
import { BookingService } from '../../services/booking.service';
import { SnackbarService } from '../../services/snackbar.service';
import { MATERIAL_IMPORTS } from '../../shared/material/material.imports';

@Component({
  selector: 'app-booking-details',
  standalone: true,
  imports: [CommonModule, RouterLink, ...MATERIAL_IMPORTS],
  templateUrl: './booking-details.component.html',
  styleUrl: './booking-details.component.css',
})
export class BookingDetailsComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly bookingService = inject(BookingService);
  private readonly snackbar = inject(SnackbarService);
  private readonly destroyRef = inject(DestroyRef);

  readonly booking = signal<Booking | null>(null);
  readonly memberName = signal('');
  readonly equipmentName = signal('');
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  constructor() {
    this.loadBooking();
  }

  statusClass(status: Booking['status']): string {
    if (status === 'COMPLETED') {
      return 'status-completed';
    }

    if (status === 'CANCELLED') {
      return 'status-cancelled';
    }

    return 'status-scheduled';
  }

  private loadBooking(): void {
    const bookingIdParam = this.route.snapshot.paramMap.get('id');
    const bookingId = Number(bookingIdParam);

    if (!Number.isFinite(bookingId) || bookingId <= 0) {
      this.errorMessage.set('Invalid booking id.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    forkJoin({
      booking: this.bookingService.getBookingById(bookingId),
      members: this.bookingService.getMemberOptions(),
      equipment: this.bookingService.getEquipmentOptions(),
    })
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: ({ booking, members, equipment }) => {
          this.booking.set(booking);
          this.memberName.set(this.resolveMemberName(booking.memberId, members));
          this.equipmentName.set(this.resolveEquipmentName(booking.equipmentId, equipment));
        },
        error: (error: Error) => {
          this.errorMessage.set(error.message);
          this.snackbar.error(error.message);
        },
      });
  }

  private resolveMemberName(memberId: number, options: BookingMemberOption[]): string {
    return options.find((member) => member.id === memberId)?.label ?? `Member #${memberId}`;
  }

  private resolveEquipmentName(equipmentId: number, options: BookingEquipmentOption[]): string {
    return options.find((equipment) => equipment.id === equipmentId)?.label ?? `Equipment #${equipmentId}`;
  }
}
