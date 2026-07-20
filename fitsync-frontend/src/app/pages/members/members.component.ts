import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, DestroyRef, ViewChild, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { finalize, merge, startWith } from 'rxjs';

import { Member, MembershipStatus, SaveMemberRequest } from '../../models/member.model';
import { DialogService } from '../../services/dialog.service';
import { MemberService } from '../../services/member.service';
import { SnackbarService } from '../../services/snackbar.service';
import { MATERIAL_IMPORTS } from '../../shared/material/material.imports';
import { EmptyStateComponent } from '../../shared/ui-state/empty-state.component';
import { ErrorStateComponent } from '../../shared/ui-state/error-state.component';
import { MemberFormDialogComponent } from './member-form-dialog.component';

type MemberStatusFilter = 'ALL' | MembershipStatus;

@Component({
  selector: 'app-members',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, EmptyStateComponent, ErrorStateComponent, ...MATERIAL_IMPORTS],
  templateUrl: './members.component.html',
  styleUrl: './members.component.css',
})
export class MembersComponent implements AfterViewInit {
  private readonly memberService = inject(MemberService);
  private readonly dialog = inject(MatDialog);
  private readonly dialogService = inject(DialogService);
  private readonly snackbar = inject(SnackbarService);
  private readonly destroyRef = inject(DestroyRef);

  readonly displayedColumns: string[] = ['member', 'email', 'status', 'actions'];
  readonly dataSource = new MatTableDataSource<Member>([]);
  readonly pageSizeOptions = [5, 10, 20];
  readonly statusOptions: MemberStatusFilter[] = ['ALL', 'ACTIVE', 'PENDING', 'EXPIRED'];

  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly statusControl = new FormControl<MemberStatusFilter>('ALL', { nonNullable: true });

  readonly isLoading = signal(false);
  readonly isSubmitting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  @ViewChild(MatPaginator) paginator?: MatPaginator;

  constructor() {
    this.dataSource.filterPredicate = (member: Member, filter: string) => {
      const [termRaw, statusRaw] = filter.split('||');
      const term = termRaw.trim();
      const status = statusRaw as MemberStatusFilter;
      const composite = `${member.firstName} ${member.lastName} ${member.email}`.toLowerCase();

      const termMatch = !term || composite.includes(term);
      const statusMatch = status === 'ALL' || member.membershipStatus === status;

      return termMatch && statusMatch;
    };

    merge(this.searchControl.valueChanges, this.statusControl.valueChanges)
      .pipe(startWith(''), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.applyFilters());

    this.loadMembers();
  }

  ngAfterViewInit(): void {
    if (this.paginator) {
      this.dataSource.paginator = this.paginator;
    }
  }

  loadMembers(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.memberService
      .listMembers()
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (members) => {
          this.dataSource.data = members;
          this.applyFilters();
        },
        error: (error: Error) => {
          this.errorMessage.set(error.message);
          this.snackbar.error(error.message);
        },
      });
  }

  openAddMemberDialog(): void {
    const dialogRef = this.dialog.open(MemberFormDialogComponent, {
      width: '760px',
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
        this.saveMember(payload, 'create');
      });
  }

  openEditMemberDialog(member: Member): void {
    const dialogRef = this.dialog.open(MemberFormDialogComponent, {
      width: '760px',
      maxWidth: '96vw',
      data: {
        mode: 'edit' as const,
        member,
      },
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((payload) => {
        if (!payload) {
          return;
        }
        this.saveMember(payload, 'edit', member.id);
      });
  }

  openDeleteMemberDialog(member: Member): void {
    this.dialogService
      .confirm({
        title: 'Delete Member',
        message: `Delete ${member.firstName} ${member.lastName}? This action cannot be undone.`,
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
        this.memberService
          .deleteMember(member.id)
          .pipe(
            finalize(() => this.isSubmitting.set(false)),
            takeUntilDestroyed(this.destroyRef),
          )
          .subscribe({
            next: () => {
              this.snackbar.success('Member deleted successfully.');
              this.loadMembers();
            },
            error: (error: Error) => {
              this.snackbar.error(error.message);
            },
          });
      });
  }

  memberDisplayName(member: Member): string {
    return `${member.firstName} ${member.lastName}`.trim();
  }

  statusClass(status: MembershipStatus): string {
    if (status === 'ACTIVE') {
      return 'status-active';
    }

    if (status === 'EXPIRED') {
      return 'status-expired';
    }

    return 'status-pending';
  }

  private saveMember(payload: SaveMemberRequest, mode: 'create' | 'edit', memberId?: number): void {
    this.isSubmitting.set(true);
    const request$ = mode === 'create' || !memberId
      ? this.memberService.createMember(payload)
      : this.memberService.updateMember(memberId, payload);

    request$
      .pipe(
        finalize(() => this.isSubmitting.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => {
          this.snackbar.success(mode === 'create' ? 'Member added successfully.' : 'Member updated successfully.');
          this.loadMembers();
        },
        error: (error: Error) => {
          this.snackbar.error(error.message);
        },
      });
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

