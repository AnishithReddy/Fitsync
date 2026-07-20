import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ChartConfiguration } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

import { DashboardActivityItem, DashboardOverview } from '../../models/dashboard.model';
import { AuthService } from '../../services/auth.service';
import { DashboardService } from '../../services/dashboard.service';
import { MATERIAL_IMPORTS } from '../../shared/material/material.imports';
import { EmptyStateComponent } from '../../shared/ui-state/empty-state.component';

const INITIAL_OVERVIEW: DashboardOverview = {
  statCards: [],
  memberGrowthLabels: [],
  memberGrowthSeries: [],
  bookingStatusLabels: [],
  bookingStatusSeries: [],
  recentActivities: [],
};

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, BaseChartDirective, EmptyStateComponent, ...MATERIAL_IMPORTS],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent {
  private readonly authService = inject(AuthService);
  private readonly dashboardService = inject(DashboardService);

  readonly userIdentity = computed(() => this.authService.userIdentity());
  readonly overview = toSignal(this.dashboardService.getOverview(), { initialValue: INITIAL_OVERVIEW });
  readonly statCards = computed(() => this.overview().statCards);
  readonly activities = computed(() => this.overview().recentActivities);
  readonly isLoading = computed(() => this.statCards().length === 0);

  readonly memberGrowthChartData = computed<ChartConfiguration<'line'>['data']>(() => ({
    labels: this.overview().memberGrowthLabels,
    datasets: [
      {
        data: this.overview().memberGrowthSeries,
        label: 'Member Growth',
        borderColor: '#38bdf8',
        backgroundColor: 'rgba(56, 189, 248, 0.2)',
        fill: true,
        tension: 0.35,
      },
    ],
  }));

  readonly bookingStatusChartData = computed<ChartConfiguration<'doughnut'>['data']>(() => ({
    labels: this.overview().bookingStatusLabels,
    datasets: [
      {
        data: this.overview().bookingStatusSeries,
        backgroundColor: ['#06b6d4', '#22c55e', '#f97316'],
        hoverOffset: 5,
      },
    ],
  }));

  readonly lineChartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#cbd5e1',
        },
      },
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(148, 163, 184, 0.12)',
        },
        ticks: {
          color: '#94a3b8',
        },
      },
      y: {
        grid: {
          color: 'rgba(148, 163, 184, 0.12)',
        },
        ticks: {
          color: '#94a3b8',
        },
      },
    },
  };

  readonly doughnutChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#cbd5e1',
          boxWidth: 14,
        },
      },
    },
  };

  activityToneClass(activity: DashboardActivityItem): string {
    if (activity.tone === 'success') {
      return 'tone-success';
    }

    if (activity.tone === 'warning') {
      return 'tone-warning';
    }

    return 'tone-info';
  }
}
