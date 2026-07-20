import { inject, Injectable } from '@angular/core';
import { catchError, forkJoin, map, of, Observable } from 'rxjs';

import { DashboardOverview } from '../models/dashboard.model';
import { BookingService } from './booking.service';
import { EquipmentService } from './equipment.service';
import { MemberService } from './member.service';

const MOCK_OVERVIEW: DashboardOverview = {
  statCards: [
    { label: 'Total Members', value: '1,248', trend: '+8.4% vs last month', trendPositive: true, icon: 'groups' },
    { label: 'Total Equipment', value: '186', trend: '+12 new machines', trendPositive: true, icon: 'fitness_center' },
    { label: 'Active Bookings', value: '94', trend: '+6.7% this week', trendPositive: true, icon: 'event_available' },
    { label: 'Revenue', value: '$48,250', trend: '+9.2% monthly growth', trendPositive: true, icon: 'payments' },
  ],
  memberGrowthLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  memberGrowthSeries: [42, 46, 49, 53, 56, 62, 68],
  bookingStatusLabels: ['Scheduled', 'Completed', 'Cancelled'],
  bookingStatusSeries: [94, 212, 17],
  recentActivities: [
    {
      id: 1,
      title: 'New member onboarded',
      detail: 'Aditi Sharma completed premium membership registration.',
      time: '10 minutes ago',
      tone: 'success',
    },
    {
      id: 2,
      title: 'Equipment maintenance completed',
      detail: 'Treadmill #12 moved back to available status.',
      time: '35 minutes ago',
      tone: 'info',
    },
    {
      id: 3,
      title: 'Booking update',
      detail: 'Evening training slot reached 90% occupancy.',
      time: '1 hour ago',
      tone: 'warning',
    },
    {
      id: 4,
      title: 'Revenue milestone',
      detail: 'Weekly revenue target crossed for the current cycle.',
      time: '3 hours ago',
      tone: 'success',
    },
  ],
};

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private readonly memberService = inject(MemberService);
  private readonly equipmentService = inject(EquipmentService);
  private readonly bookingService = inject(BookingService);

  getOverview(): Observable<DashboardOverview> {
    return forkJoin({
      members: this.memberService.listMembers().pipe(catchError(() => of([]))),
      equipment: this.equipmentService.listEquipment().pipe(catchError(() => of([]))),
      bookings: this.bookingService.listBookings().pipe(catchError(() => of([]))),
    }).pipe(
      map(({ members, equipment, bookings }) => {
        if (!members.length && !equipment.length && !bookings.length) {
          return MOCK_OVERVIEW;
        }

        const totalMembers = members.length;
        const totalEquipment = equipment.length;
        const activeBookings = bookings.filter((booking) => booking.status === 'SCHEDULED').length;
        const completedBookings = bookings.filter((booking) => booking.status === 'COMPLETED').length;
        const cancelledBookings = bookings.filter((booking) => booking.status === 'CANCELLED').length;
        const estimatedRevenue = (activeBookings * 24) + (completedBookings * 18) + (totalMembers * 12);

        return {
          statCards: [
            {
              label: 'Total Members',
              value: totalMembers.toLocaleString(),
              trend: `${members.filter((member) => member.membershipStatus === 'ACTIVE').length} active memberships`,
              trendPositive: true,
              icon: 'groups',
            },
            {
              label: 'Total Equipment',
              value: totalEquipment.toLocaleString(),
              trend: `${equipment.filter((item) => item.availability === 'AVAILABLE').length} currently available`,
              trendPositive: true,
              icon: 'fitness_center',
            },
            {
              label: 'Active Bookings',
              value: activeBookings.toLocaleString(),
              trend: `${completedBookings.toLocaleString()} completed sessions`,
              trendPositive: true,
              icon: 'event_available',
            },
            {
              label: 'Revenue',
              value: `$${estimatedRevenue.toLocaleString()}`,
              trend: 'Estimated from booking throughput',
              trendPositive: true,
              icon: 'payments',
            },
          ],
          memberGrowthLabels: MOCK_OVERVIEW.memberGrowthLabels,
          memberGrowthSeries: MOCK_OVERVIEW.memberGrowthSeries,
          bookingStatusLabels: ['Scheduled', 'Completed', 'Cancelled'],
          bookingStatusSeries: [activeBookings, completedBookings, cancelledBookings],
          recentActivities: bookings.slice(0, 4).map((booking, index) => ({
            id: booking.id,
            title: `Booking #${booking.id}`,
            detail: `Member ${booking.memberId} reserved equipment ${booking.equipmentId}.`,
            time: booking.bookingTime,
            tone: index % 2 === 0 ? ('info' as const) : ('success' as const),
          })),
        };
      }),
      map((overview) => ({
        ...overview,
        recentActivities: overview.recentActivities.length ? overview.recentActivities : MOCK_OVERVIEW.recentActivities,
      })),
    );
  }
}
