import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { Equipment } from '../../models/equipment.model';
import { EquipmentService } from '../../services/equipment.service';
import { SnackbarService } from '../../services/snackbar.service';
import { MATERIAL_IMPORTS } from '../../shared/material/material.imports';

@Component({
  selector: 'app-equipment-details',
  standalone: true,
  imports: [CommonModule, RouterLink, ...MATERIAL_IMPORTS],
  templateUrl: './equipment-details.component.html',
  styleUrl: './equipment-details.component.css',
})
export class EquipmentDetailsComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly equipmentService = inject(EquipmentService);
  private readonly snackbar = inject(SnackbarService);
  private readonly destroyRef = inject(DestroyRef);

  readonly equipment = signal<Equipment | null>(null);
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  constructor() {
    this.loadEquipment();
  }

  conditionClass(status: Equipment['conditionStatus']): string {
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

  availabilityClass(status: Equipment['availability']): string {
    if (status === 'AVAILABLE') {
      return 'availability-available';
    }

    if (status === 'IN_USE') {
      return 'availability-in-use';
    }

    return 'availability-unavailable';
  }

  private loadEquipment(): void {
    const equipmentIdParam = this.route.snapshot.paramMap.get('id');
    const equipmentId = Number(equipmentIdParam);

    if (!Number.isFinite(equipmentId) || equipmentId <= 0) {
      this.errorMessage.set('Invalid equipment id.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.equipmentService
      .getEquipmentById(equipmentId)
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (equipment) => this.equipment.set(equipment),
        error: (error: Error) => {
          this.errorMessage.set(error.message);
          this.snackbar.error(error.message);
        },
      });
  }
}
