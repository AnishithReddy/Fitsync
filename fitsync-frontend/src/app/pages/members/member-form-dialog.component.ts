import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { Member, MembershipStatus, SaveMemberRequest } from '../../models/member.model';
import { MATERIAL_IMPORTS } from '../../shared/material/material.imports';

export interface MemberFormDialogData {
  mode: 'create' | 'edit';
  member?: Member;
}

@Component({
  selector: 'app-member-form-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ...MATERIAL_IMPORTS],
  templateUrl: './member-form-dialog.component.html',
  styleUrl: './member-form-dialog.component.css',
})
export class MemberFormDialogComponent {
  private readonly formBuilder = inject(FormBuilder);

  readonly dialogRef = inject(MatDialogRef<MemberFormDialogComponent, SaveMemberRequest | undefined>);
  readonly data = inject<MemberFormDialogData>(MAT_DIALOG_DATA);

  readonly statusOptions: MembershipStatus[] = ['ACTIVE', 'PENDING', 'EXPIRED'];
  readonly title = this.data.mode === 'create' ? 'Add New Member' : 'Edit Member';
  readonly submitLabel = this.data.mode === 'create' ? 'Create Member' : 'Save Changes';

  readonly form = this.formBuilder.nonNullable.group({
    firstName: [this.data.member?.firstName ?? '', [Validators.required, Validators.minLength(2)]],
    lastName: [this.data.member?.lastName ?? '', [Validators.required, Validators.minLength(1)]],
    email: [this.data.member?.email ?? '', [Validators.required, Validators.email]],
    membershipStatus: [this.data.member?.membershipStatus ?? 'PENDING' as MembershipStatus, [Validators.required]],
    phone: [this.data.member?.phone ?? ''],
    address: [this.data.member?.address ?? ''],
    notes: [this.data.member?.notes ?? ''],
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
