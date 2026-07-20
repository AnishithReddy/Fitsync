import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, DestroyRef, ViewChild, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { finalize, forkJoin, merge, startWith } from 'rxjs';

import { Booking, BookingEquipmentOption, BookingMemberOption, BookingStatus } from '../../models/booking.model';
import { BookingService } from '../../services/booking.service';
import { DialogService } from '../../services/dialog.service';
import { SnackbarService } from '../../services/snackbar.service';
import { MATERIAL_IMPORTS } from '../../shared/material/material.imports';
import { EmptyStateComponent } from '../../shared/ui-state/empty-state.component';
import { ErrorStateComponent } from '../../shared/ui-state/error-state.component';

interface BookingTableRow {
  id: number;
  memberId: number;
  equipmentId: number;
  memberName: string;
  equipmentName: string;
  bookingDate: string;
  bookingTime: string;
  status: BookingStatus;
}

type BookingStatusFilter = 'ALL' | BookingStatus;

@Component({
  selector: 'app-bookings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, EmptyStateComponent, ErrorStateComponent, ...MATERIAL_IMPORTS],
  templateUrl: './bookings.component.html',
  styleUrl: './bookings.component.css',
})
export class BookingsComponent implements AfterViewInit {
  private readonly bookingService = inject(BookingService);
  private readonly dialogService = inject(DialogService);
  private readonly snackbar = inject(SnackbarService);
  private readonly destroyRef = inject(DestroyRef);

  readonly displayedColumns: string[] = ['member', 'equipment', 'schedule', 'status', 'actions'];
  readonly dataSource = new MatTableDataSource<BookingTableRow>([]);
  readonly pageSizeOptions = [5, 10, 20];
  readonly statusOptions: BookingStatusFilter[] = ['ALL', 'SCHEDULED', 'COMPLETED', 'CANCELLED'];

  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly statusControl = new FormControl<BookingStatusFilter>('ALL', { nonNullable: true });

  readonly isLoading = signal(false);
  readonly isDeleting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  @ViewChild(MatPaginator) paginator?: MatPaginator;

  constructor() {
    this.dataSource.filterPredicate = (row: BookingTableRow, filter: string) => {
      const [termRaw, statusRaw] = filter.split('||');
      const term = termRaw.trim();
      const status = statusRaw as BookingStatusFilter;
      const composite = `${row.memberName} ${row.equipmentName} ${row.bookingDate} ${row.bookingTime}`.toLowerCase();

      const termMatch = !term || composite.includes(term);
      const statusMatch = status === 'ALL' || row.status === status;

      return termMatch && statusMatch;
    };

    merge(this.searchControl.valueChanges, this.statusControl.valueChanges)
      .pipe(startWith(''), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.applyFilters());

    this.loadBookings();
  }

  ngAfterViewInit(): void {
    if (this.paginator) {
      this.dataSource.paginator = this.paginator;
    }
  }

  loadBookings(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    forkJoin({
      bookings: this.bookingService.listBookings(),
      members: this.bookingService.getMemberOptions(),
      equipment: this.bookingService.getEquipmentOptions(),
    })
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: ({ bookings, members, equipment }) => {
          const memberMap = new Map<number, string>(members.map((member) => [member.id, member.label]));
          const equipmentMap = new Map<number, string>(equipment.map((item) => [item.id, item.label]));

          this.dataSource.data = bookings.map((booking) => this.toRow(booking, memberMap, equipmentMap));
          this.applyFilters();
        },
        error: (error: Error) => {
          this.errorMessage.set(error.message);
          this.snackbar.error(error.message);
        },
      });
  }

  openDeleteDialog(row: BookingTableRow): void {
    this.dialogService
      .confirm({
        title: 'Delete Booking',
        message: `Delete booking for ${row.memberName} on ${row.bookingDate} ${row.bookingTime}?`,
        confirmText: 'Delete',
        confirmColor: 'warn',
        icon: 'event_busy',
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((confirmed) => {
        if (!confirmed) {
          return;
        }

        this.isDeleting.set(true);
        this.bookingService
          .deleteBooking(row.id)
          .pipe(
            finalize(() => this.isDeleting.set(false)),
            takeUntilDestroyed(this.destroyRef),
          )
          .subscribe({
            next: () => {
              this.snackbar.success('Booking deleted successfully.');
              this.loadBookings();
            },
            error: (error: Error) => {
              this.snackbar.error(error.message);
            },
          });
      });
  }

  statusClass(status: BookingStatus): string {
    if (status === 'COMPLETED') {
      return 'status-completed';
    }

    if (status === 'CANCELLED') {
      return 'status-cancelled';
    }

    return 'status-scheduled';
  }

  private toRow(
    booking: Booking,
    memberMap: Map<number, string>,
    equipmentMap: Map<number, string>,
  ): BookingTableRow {
    return {
      id: booking.id,
      memberId: booking.memberId,
      equipmentId: booking.equipmentId,
      memberName: memberMap.get(booking.memberId) ?? `Member #${booking.memberId}`,
      equipmentName: equipmentMap.get(booking.equipmentId) ?? `Equipment #${booking.equipmentId}`,
      bookingDate: booking.bookingDate || 'N/A',
      bookingTime: booking.bookingTime || 'N/A',
      status: booking.status,
    };
  }

  hasActiveFilters(): boolean {
    return this.searchControl.value.trim().length > 0 || this.statusControl.value !== 'ALL';
  }

  resetFilters(): void {
    this.searchControl.setValue('');
    this.statusControl.setValue('ALL');
  }

  private applyFilters(): void {
    const term = this.searchControl.value.trim().toLowerCase();
    const status = this.statusControl.value;

    this.dataSource.filter = `${term}||${status}`;
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }
}

