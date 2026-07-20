export interface DashboardStatCard {
  label: string;
  value: string;
  trend: string;
  trendPositive: boolean;
  icon: string;
}

export interface DashboardActivityItem {
  id: number;
  title: string;
  detail: string;
  time: string;
  tone: 'info' | 'success' | 'warning';
}

export interface DashboardOverview {
  statCards: DashboardStatCard[];
  memberGrowthLabels: string[];
  memberGrowthSeries: number[];
  bookingStatusLabels: string[];
  bookingStatusSeries: number[];
  recentActivities: DashboardActivityItem[];
}
