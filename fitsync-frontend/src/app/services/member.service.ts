import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, catchError, map } from 'rxjs';

import { API_ENDPOINTS } from '../core/config/api-endpoints';
import { Member, MembershipStatus, SaveMemberRequest } from '../models/member.model';
import { BaseApiService } from './base-api.service';

interface MemberApiDto {
  id: number;
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  membershipStatus?: string;
  status?: string;
  phone?: string;
  address?: string;
  notes?: string;
  joinedAt?: string;
}

interface MemberApiResponse {
  content?: MemberApiDto[];
}

interface SaveMemberApiDto {
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  membershipStatus: MembershipStatus;
  phone?: string;
  address?: string;
  notes?: string;
}

@Injectable({
  providedIn: 'root',
})
export class MemberService extends BaseApiService {
  private readonly http = inject(HttpClient);

  listMembers(): Observable<Member[]> {
    return this.withFallback<MemberApiDto[] | MemberApiResponse>(
      API_ENDPOINTS.members.list,
      (url) => this.http.get<MemberApiDto[] | MemberApiResponse>(url),
    ).pipe(
      map((response) => {
        const items = Array.isArray(response) ? response : (response.content ?? []);
        return items.map((item) => this.toMember(item));
      }),
      catchError((error) => this.handleError(error, 'Unable to load members')),
    );
  }

  getMemberById(id: number): Observable<Member> {
    const urls = API_ENDPOINTS.members.list.map((url) => `${url}/${id}`);

    return this.withFallback<MemberApiDto>(urls, (url) => this.http.get<MemberApiDto>(url)).pipe(
      map((response) => this.toMember(response)),
      catchError((error) => this.handleError(error, 'Unable to load member details')),
    );
  }

  createMember(payload: SaveMemberRequest): Observable<Member> {
    return this.withFallback<MemberApiDto>(
      API_ENDPOINTS.members.list,
      (url) => this.http.post<MemberApiDto>(url, this.toSavePayload(payload)),
    ).pipe(
      map((created) => this.toMember(created, payload)),
      catchError((error) => this.handleError(error, 'Unable to create member')),
    );
  }

  updateMember(id: number, payload: SaveMemberRequest): Observable<Member> {
    const updateUrls = API_ENDPOINTS.members.list.map((url) => `${url}/${id}`);

    return this.withFallback<MemberApiDto>(updateUrls, (url) => this.http.put<MemberApiDto>(url, this.toSavePayload(payload))).pipe(
      map((updated) => this.toMember(updated, payload)),
      catchError((error) => this.handleError(error, 'Unable to update member')),
    );
  }

  deleteMember(id: number): Observable<void> {
    const deleteUrls = API_ENDPOINTS.members.list.map((url) => `${url}/${id}`);

    return this.withFallback<void>(deleteUrls, (url) => this.http.delete<void>(url)).pipe(
      catchError((error) => this.handleError(error, 'Unable to delete member')),
    );
  }

  private toSavePayload(payload: SaveMemberRequest): SaveMemberApiDto {
    return {
      firstName: payload.firstName.trim(),
      lastName: payload.lastName.trim(),
      name: `${payload.firstName} ${payload.lastName}`.trim(),
      email: payload.email.trim(),
      membershipStatus: payload.membershipStatus,
      phone: payload.phone?.trim(),
      address: payload.address?.trim(),
      notes: payload.notes?.trim(),
    };
  }

  private toMember(item: MemberApiDto, payloadOverride?: SaveMemberRequest): Member {
    if (payloadOverride) {
      return {
        id: item.id,
        firstName: payloadOverride.firstName,
        lastName: payloadOverride.lastName,
        email: payloadOverride.email,
        membershipStatus: payloadOverride.membershipStatus,
        phone: payloadOverride.phone,
        address: payloadOverride.address,
        notes: payloadOverride.notes,
        joinedAt: item.joinedAt,
      };
    }

    const name = (item.name ?? '').trim();
    const splitName = name ? name.split(' ') : [];
    const firstName = (item.firstName ?? splitName[0] ?? 'Member').trim();
    const lastName = (item.lastName ?? splitName.slice(1).join(' ') ?? '').trim();

    return {
      id: item.id,
      firstName,
      lastName,
      email: (item.email ?? '').trim(),
      membershipStatus: this.toMembershipStatus(item.membershipStatus ?? item.status),
      phone: item.phone?.trim(),
      address: item.address?.trim(),
      notes: item.notes?.trim(),
      joinedAt: item.joinedAt,
    };
  }

  private toMembershipStatus(rawStatus?: string): MembershipStatus {
    const normalized = (rawStatus ?? 'PENDING').toUpperCase();

    if (normalized === 'ACTIVE' || normalized === 'EXPIRED' || normalized === 'PENDING') {
      return normalized;
    }

    return 'PENDING';
  }
}
