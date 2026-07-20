import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, DestroyRef, ViewChild, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { finalize, merge, startWith } from 'rxjs';

import {
  Equipment,
  EquipmentAvailability,
  EquipmentConditionStatus,
  SaveEquipmentRequest,
} from '../../models/equipment.model';
import { DialogService } from '../../services/dialog.service';
import { EquipmentService } from '../../services/equipment.service';
import { SnackbarService } from '../../services/snackbar.service';
import { MATERIAL_IMPORTS } from '../../shared/material/material.imports';
import { EmptyStateComponent } from '../../shared/ui-state/empty-state.component';
import { ErrorStateComponent } from '../../shared/ui-state/error-state.component';
import { EquipmentFormDialogComponent } from './equipment-form-dialog.component';

type ConditionFilter = 'ALL' | EquipmentConditionStatus;
type AvailabilityFilter = 'ALL' | EquipmentAvailability;

@Component({
  selector: 'app-equipment',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, EmptyStateComponent, ErrorStateComponent, ...MATERIAL_IMPORTS],
  templateUrl: './equipment.component.html',
  styleUrl: './equipment.component.css',
})
export class EquipmentComponent implements AfterViewInit {
  private readonly equipmentService = inject(EquipmentService);
  private readonly dialog = inject(MatDialog);
  private readonly dialogService = inject(DialogService);
  private readonly snackbar = inject(SnackbarService);
  private readonly destroyRef = inject(DestroyRef);

  readonly displayedColumns: string[] = ['machineName', 'conditionStatus', 'lastMaintenanceDate', 'availability', 'actions'];
  readonly dataSource = new MatTableDataSource<Equipment>([]);
  readonly pageSizeOptions = [5, 10, 20];

  readonly conditionOptions: ConditionFilter[] = ['ALL', 'EXCELLENT', 'GOOD', 'FAIR', 'NEEDS_REPAIR'];
  readonly availabilityOptions: AvailabilityFilter[] = ['ALL', 'AVAILABLE', 'IN_USE', 'UNAVAILABLE'];

  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly conditionControl = new FormControl<ConditionFilter>('ALL', { nonNullable: true });
  readonly availabilityControl = new FormControl<AvailabilityFilter>('ALL', { nonNullable: true });

  readonly isLoading = signal(false);
  readonly isSubmitting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  @ViewChild(MatPaginator) paginator?: MatPaginator;

  constructor() {
    this.dataSource.filterPredicate = (equipment: Equipment, filter: string) => {
      const [termRaw, conditionRaw, availabilityRaw] = filter.split('||');
      const term = termRaw.trim();
      const condition = conditionRaw as ConditionFilter;
      const availability = availabilityRaw as AvailabilityFilter;

      const composite = `${equipment.machineName} ${equipment.conditionStatus} ${equipment.availability}`.toLowerCase();

      const termMatch = !term || composite.includes(term);
      const conditionMatch = condition === 'ALL' || equipment.conditionStatus === condition;
      const availabilityMatch = availability === 'ALL' || equipment.availability === availability;

      return termMatch && conditionMatch && availabilityMatch;
    };

    merge(this.searchControl.valueChanges, this.conditionControl.valueChanges, this.availabilityControl.valueChanges)
      .pipe(startWith(''), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.applyFilters());

    this.loadEquipment();
  }

  ngAfterViewInit(): void {
    if (this.paginator) {
      this.dataSource.paginator = this.paginator;
    }
  }

  loadEquipment(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.equipmentService
      .listEquipment()
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (equipment) => {
          this.dataSource.data = equipment;
          this.applyFilters();
        },
        error: (error: Error) => {
          this.errorMessage.set(error.message);
          this.snackbar.error(error.message);
        },
      });
  }

  openAddEquipmentDialog(): void {
    const dialogRef = this.dialog.open(EquipmentFormDialogComponent, {
      width: '700px',
      maxWidth: '96vw',
      data: { mode: 'create' as const },
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((payload) => {
        if (!payload) {
          return;
        }
        this.saveEquipment(payload, 'create');
      });
  }

  openEditEquipmentDialog(equipment: Equipment): void {
    const dialogRef = this.dialog.open(EquipmentFormDialogComponent, {
      width: '700px',
      maxWidth: '96vw',
      data: {
        mode: 'edit' as const,
        equipment,
      },
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((payload) => {
        if (!payload) {
          return;
        }
        this.saveEquipment(payload, 'edit', equipment.id);
      });
  }

  openDeleteEquipmentDialog(equipment: Equipment): void {
    this.dialogService
      .confirm({
        title: 'Delete Equipment',
        message: `Delete ${equipment.machineName}? This action cannot be undone.`,
        confirmText: 'Delete',
        confirmColor: 'warn',
        icon: 'delete',
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((confirmed) => {
        if (!confirmed) {
          return;
        }

        this.isSubmitting.set(true);
        this.equipmentService
          .deleteEquipment(equipment.id)
          .pipe(
            finalize(() => this.isSubmitting.set(false)),
            takeUntilDestroyed(this.destroyRef),
          )
          .subscribe({
            next: () => {
              this.snackbar.success('Equipment deleted successfully.');
              this.loadEquipment();
            },
            error: (error: Error) => {
              this.snackbar.error(error.message);
            },
          });
      });
  }

  conditionClass(status: EquipmentConditionStatus): string {
    if (status === 'EXCELLENT') {
      return 'condition-excellent';
    }

    if (status === 'GOOD') {
      return 'condition-good';
    }

    if (status === 'FAIR') {
      return 'condition-fair';
    }

    return 'condition-needs-repair';
  }

  availabilityClass(status: EquipmentAvailability): string {
    if (status === 'AVAILABLE') {
      return 'availability-available';
    }

    if (status === 'IN_USE') {
      return 'availability-in-use';
    }

    return 'availability-unavailable';
  }

  private saveEquipment(payload: SaveEquipmentRequest, mode: 'create' | 'edit', equipmentId?: number): void {
    this.isSubmitting.set(true);

    const request$ = mode === 'create' || !equipmentId
      ? this.equipmentService.createEquipment(payload)
      : this.equipmentService.updateEquipment(equipmentId, payload);

    request$
      .pipe(
        finalize(() => this.isSubmitting.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => {
          this.snackbar.success(mode === 'create' ? 'Equipment added successfully.' : 'Equipment updated successfully.');
          this.loadEquipment();
        },
        error: (error: Error) => {
          this.snackbar.error(error.message);
        },
      });
  }

  hasActiveFilters(): boolean {
    return this.searchControl.value.trim().length > 0 || this.conditionControl.value !== 'ALL' || this.availabilityControl.value !== 'ALL';
  }

  resetFilters(): void {
    this.searchControl.setValue('');
    this.conditionControl.setValue('ALL');
    this.availabilityControl.setValue('ALL');
  }

  private applyFilters(): void {
    const term = this.searchControl.value.trim().toLowerCase();
    const condition = this.conditionControl.value;
    const availability = this.availabilityControl.value;

    this.dataSource.filter = `${term}||${condition}||${availability}`;
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }
}

