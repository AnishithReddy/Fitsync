import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { Member } from '../../models/member.model';
import { MemberService } from '../../services/member.service';
import { SnackbarService } from '../../services/snackbar.service';
import { MATERIAL_IMPORTS } from '../../shared/material/material.imports';

@Component({
  selector: 'app-member-details',
  standalone: true,
  imports: [CommonModule, RouterLink, ...MATERIAL_IMPORTS],
  templateUrl: './member-details.component.html',
  styleUrl: './member-details.component.css',
})
export class MemberDetailsComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly memberService = inject(MemberService);
  private readonly snackbar = inject(SnackbarService);
  private readonly destroyRef = inject(DestroyRef);

  readonly member = signal<Member | null>(null);
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  constructor() {
    this.loadMember();
  }

  private loadMember(): void {
    const memberIdParam = this.route.snapshot.paramMap.get('id');
    const memberId = Number(memberIdParam);

    if (!Number.isFinite(memberId) || memberId <= 0) {
      this.errorMessage.set('Invalid member id.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.memberService
      .getMemberById(memberId)
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (member) => this.member.set(member),
        error: (error: Error) => {
          this.errorMessage.set(error.message);
          this.snackbar.error(error.message);
        },
      });
  }

  statusClass(status: Member['membershipStatus']): string {
    if (status === 'ACTIVE') {
      return 'status-active';
    }
    if (status === 'EXPIRED') {
      return 'status-expired';
    }
    return 'status-pending';
  }
}
