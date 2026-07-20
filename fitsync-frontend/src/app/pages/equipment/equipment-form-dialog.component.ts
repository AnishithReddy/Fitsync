import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import {
  Equipment,
  EquipmentAvailability,
  EquipmentConditionStatus,
  SaveEquipmentRequest,
} from '../../models/equipment.model';
import { MATERIAL_IMPORTS } from '../../shared/material/material.imports';

export interface EquipmentFormDialogData {
  mode: 'create' | 'edit';
  equipment?: Equipment;
}

@Component({
  selector: 'app-equipment-form-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ...MATERIAL_IMPORTS],
  templateUrl: './equipment-form-dialog.component.html',
  styleUrl: './equipment-form-dialog.component.css',
})
export class EquipmentFormDialogComponent {
  private readonly formBuilder = inject(FormBuilder);

  readonly dialogRef = inject(MatDialogRef<EquipmentFormDialogComponent, SaveEquipmentRequest | undefined>);
  readonly data = inject<EquipmentFormDialogData>(MAT_DIALOG_DATA);

  readonly conditionOptions: EquipmentConditionStatus[] = ['EXCELLENT', 'GOOD', 'FAIR', 'NEEDS_REPAIR'];
  readonly availabilityOptions: EquipmentAvailability[] = ['AVAILABLE', 'IN_USE', 'UNAVAILABLE'];
  readonly title = this.data.mode === 'create' ? 'Add Equipment' : 'Edit Equipment';
  readonly submitLabel = this.data.mode === 'create' ? 'Create Equipment' : 'Save Changes';

  readonly form = this.formBuilder.nonNullable.group({
    machineName: [this.data.equipment?.machineName ?? '', [Validators.required, Validators.minLength(2)]],
    conditionStatus: [this.data.equipment?.conditionStatus ?? 'GOOD' as EquipmentConditionStatus, [Validators.required]],
    lastMaintenanceDate: [this.data.equipment?.lastMaintenanceDate ?? '', [Validators.required]],
    availability: [this.data.equipment?.availability ?? 'AVAILABLE' as EquipmentAvailability, [Validators.required]],
  });

  close(): void {
    this.dialogRef.close();
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.dialogRef.close(this.form.getRawValue());
  }
}
