import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, tap } from 'rxjs';

import { API_ENDPOINTS } from '../core/config/api-endpoints';
import { AvatarUploadResponse, ChangePasswordRequest, ChangePasswordResponse, UpdateProfileRequest, UserProfile } from '../models/profile.model';
import { BaseApiService } from './base-api.service';

interface ProfileApiDto {
  id?: number;
  userId?: number;
  username?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  phone?: string;
  avatar?: string;
  avatarUrl?: string;
  role?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface ProfileEnvelopeResponse {
  profile?: ProfileApiDto;
  data?: ProfileApiDto;
  message?: string;
}

@Injectable({
  providedIn: 'root',
})
export class ProfileService extends BaseApiService {
  private readonly http = inject(HttpClient);
  private cachedProfile: UserProfile | null = null;

  getProfile(): Observable<UserProfile> {
    return this.withFallback<ProfileApiDto | ProfileEnvelopeResponse>(
      API_ENDPOINTS.auth.profile,
      (url) => this.http.get<ProfileApiDto | ProfileEnvelopeResponse>(url),
    ).pipe(
      map((response) => this.mapProfileResponse(response)),
      tap((profile) => {
        this.cachedProfile = profile;
      }),
      catchError((error) => this.handleError(error, 'Unable to fetch profile information')),
    );
  }

  updateProfile(payload: UpdateProfileRequest): Observable<UserProfile> {
    const sanitizedPayload = this.toUpdatePayload(payload);

    return this.withFallback<ProfileApiDto | ProfileEnvelopeResponse>(
      API_ENDPOINTS.auth.profile,
      (url) => this.http.put<ProfileApiDto | ProfileEnvelopeResponse>(url, sanitizedPayload),
    ).pipe(
      map((response) => this.mapProfileResponse(response, sanitizedPayload)),
      tap((profile) => {
        this.cachedProfile = profile;
      }),
      catchError((error) => this.handleError(error, 'Unable to update profile information')),
    );
  }

  changePassword(payload: ChangePasswordRequest): Observable<ChangePasswordResponse> {
    return this.withFallback<ChangePasswordResponse>(
      API_ENDPOINTS.auth.changePassword,
      (url) => this.http.put<ChangePasswordResponse>(url, payload),
    ).pipe(
      map((response) => ({
        success: response.success ?? true,
        message: response.message,
      })),
      catchError((error) => this.handleError(error, 'Unable to change password')),
    );
  }

  uploadAvatar(file: File): Observable<AvatarUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    return this.withFallback<AvatarUploadResponse>(
      API_ENDPOINTS.auth.avatarUpload,
      (url) => this.http.post<AvatarUploadResponse>(url, formData),
    ).pipe(
      tap((response) => {
        if (this.cachedProfile && response.url) {
          this.cachedProfile = {
            ...this.cachedProfile,
            avatarUrl: response.url,
          };
        }
      }),
      catchError((error) => this.handleError(error, 'Unable to upload avatar')),
    );
  }

  getCachedProfile(): UserProfile | null {
    return this.cachedProfile;
  }

  private mapProfileResponse(
    response: ProfileApiDto | ProfileEnvelopeResponse,
    payload?: UpdateProfileRequest,
  ): UserProfile {
    const dto = this.pickProfileDto(response);

    const username = (dto.username ?? payload?.username ?? 'member').trim();
    const email = (dto.email ?? payload?.email ?? '').trim();
    const firstName = (dto.firstName ?? payload?.firstName ?? '').trim();
    const lastName = (dto.lastName ?? payload?.lastName ?? '').trim();
    const phoneNumber = (dto.phoneNumber ?? dto.phone ?? payload?.phoneNumber ?? '').trim();

    return {
      id: dto.id ?? dto.userId,
      username,
      email,
      firstName: firstName || undefined,
      lastName: lastName || undefined,
      phoneNumber: phoneNumber || undefined,
      avatarUrl: (dto.avatarUrl ?? dto.avatar ?? '').trim() || undefined,
      role: dto.role?.trim(),
      createdAt: dto.createdAt,
      updatedAt: dto.updatedAt,
    };
  }

  private pickProfileDto(response: ProfileApiDto | ProfileEnvelopeResponse): ProfileApiDto {
    if ('profile' in response && response.profile) {
      return response.profile;
    }

    if ('data' in response && response.data) {
      return response.data;
    }

    return response as ProfileApiDto;
  }

  private toUpdatePayload(payload: UpdateProfileRequest): UpdateProfileRequest {
    return {
      username: payload.username.trim(),
      email: payload.email.trim(),
      firstName: payload.firstName?.trim() || undefined,
      lastName: payload.lastName?.trim() || undefined,
      phoneNumber: payload.phoneNumber?.trim() || undefined,
    };
  }
}
