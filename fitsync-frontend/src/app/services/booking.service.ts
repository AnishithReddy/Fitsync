import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, catchError, map } from 'rxjs';

import { API_ENDPOINTS } from '../core/config/api-endpoints';
import {
  Booking,
  BookingEquipmentOption,
  BookingMemberOption,
  BookingStatus,
  SaveBookingRequest,
} from '../models/booking.model';
import { BaseApiService } from './base-api.service';
import { EquipmentService } from './equipment.service';
import { MemberService } from './member.service';

interface BookingApiDto {
  id: number;
  memberId: number;
  equipmentId: number;
  bookingTime?: string;
  status?: string;
}

interface BookingApiResponse {
  content?: BookingApiDto[];
}

interface SaveBookingApiDto {
  memberId: number;
  equipmentId: number;
  bookingTime: string;
  status: BookingStatus;
}

@Injectable({
  providedIn: 'root',
})
export class BookingService extends BaseApiService {
  private readonly http = inject(HttpClient);
  private readonly memberService = inject(MemberService);
  private readonly equipmentService = inject(EquipmentService);

  listBookings(): Observable<Booking[]> {
    return this.withFallback<BookingApiDto[] | BookingApiResponse>(
      API_ENDPOINTS.bookings.list,
      (url) => this.http.get<BookingApiDto[] | BookingApiResponse>(url),
    ).pipe(
      map((response) => {
        const items = Array.isArray(response) ? response : (response.content ?? []);
        return items.map((item) => this.toBooking(item));
      }),
      catchError((error) => this.handleError(error, 'Unable to load bookings')),
    );
  }

  getBookingById(id: number): Observable<Booking> {
    const urls = API_ENDPOINTS.bookings.list.map((url) => `${url}/${id}`);

    return this.withFallback<BookingApiDto>(urls, (url) => this.http.get<BookingApiDto>(url)).pipe(
      map((response) => this.toBooking(response)),
      catchError((error) => this.handleError(error, 'Unable to load booking details')),
    );
  }

  createBooking(payload: SaveBookingRequest): Observable<Booking> {
    return this.withFallback<BookingApiDto>(
      API_ENDPOINTS.bookings.list,
      (url) => this.http.post<BookingApiDto>(url, this.toSavePayload(payload)),
    ).pipe(
      map((created) => this.toBooking(created, payload)),
      catchError((error) => this.handleError(error, 'Unable to create booking')),
    );
  }

  updateBooking(id: number, payload: SaveBookingRequest): Observable<Booking> {
    const updateUrls = API_ENDPOINTS.bookings.list.map((url) => `${url}/${id}`);

    return this.withFallback<BookingApiDto>(
      updateUrls,
      (url) => this.http.put<BookingApiDto>(url, this.toSavePayload(payload)),
    ).pipe(
      map((updated) => this.toBooking(updated, payload)),
      catchError((error) => this.handleError(error, 'Unable to update booking')),
    );
  }

  deleteBooking(id: number): Observable<void> {
    const deleteUrls = API_ENDPOINTS.bookings.list.map((url) => `${url}/${id}`);

    return this.withFallback<void>(deleteUrls, (url) => this.http.delete<void>(url)).pipe(
      catchError((error) => this.handleError(error, 'Unable to delete booking')),
    );
  }

  getMemberOptions(): Observable<BookingMemberOption[]> {
    return this.memberService.listMembers().pipe(
      map((members) =>
        members.map((member) => ({
          id: member.id,
          label: `${member.firstName} ${member.lastName}`.trim(),
        })),
      ),
      catchError((error) => this.handleError(error, 'Unable to load member options')),
    );
  }

  getEquipmentOptions(): Observable<BookingEquipmentOption[]> {
    return this.equipmentService.listEquipment().pipe(
      map((equipment) =>
        equipment.map((item) => ({
          id: item.id,
          label: item.machineName,
        })),
      ),
      catchError((error) => this.handleError(error, 'Unable to load equipment options')),
    );
  }

  private toSavePayload(payload: SaveBookingRequest): SaveBookingApiDto {
    return {
      memberId: payload.memberId,
      equipmentId: payload.equipmentId,
      bookingTime: this.toDateTime(payload.bookingDate, payload.bookingTime),
      status: payload.status,
    };
  }

  private toBooking(item: BookingApiDto, payloadOverride?: SaveBookingRequest): Booking {
    if (payloadOverride) {
      return {
        id: item.id,
        memberId: payloadOverride.memberId,
        equipmentId: payloadOverride.equipmentId,
        bookingDate: payloadOverride.bookingDate,
        bookingTime: payloadOverride.bookingTime,
        status: payloadOverride.status,
      };
    }

    const parsed = this.parseDateTime(item.bookingTime);

    return {
      id: item.id,
      memberId: item.memberId,
      equipmentId: item.equipmentId,
      bookingDate: parsed.date,
      bookingTime: parsed.time,
      status: this.toBookingStatus(item.status),
    };
  }

  private parseDateTime(rawDateTime?: string): { date: string; time: string } {
    if (!rawDateTime) {
      return {
        date: '',
        time: '',
      };
    }

    const normalized = rawDateTime.replace(' ', 'T');
    const [datePart, timePartRaw] = normalized.split('T');
    const timePart = (timePartRaw ?? '').slice(0, 5);

    return {
      date: /^\d{4}-\d{2}-\d{2}$/.test(datePart) ? datePart : '',
      time: /^\d{2}:\d{2}$/.test(timePart) ? timePart : '',
    };
  }

  private toDateTime(date: string, time: string): string {
    const safeDate = date.trim();
    const safeTime = time.trim();
    return `${safeDate}T${safeTime}:00`;
  }

  private toBookingStatus(rawStatus?: string): BookingStatus {
    const normalized = (rawStatus ?? 'SCHEDULED').toUpperCase();

    if (normalized === 'COMPLETED' || normalized === 'CANCELLED' || normalized === 'SCHEDULED') {
      return normalized;
    }

    if (normalized === 'ACTIVE') {
      return 'SCHEDULED';
    }

    return 'SCHEDULED';
  }
}
