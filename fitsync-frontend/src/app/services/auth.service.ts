import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { PLATFORM_ID, computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { jwtDecode } from 'jwt-decode';
import { Observable, catchError, map, tap } from 'rxjs';

import { API_ENDPOINTS } from '../core/config/api-endpoints';
import { AuthResponse, LoginRequest, RegisterRequest, UserIdentity } from '../models/auth.model';
import { BaseApiService } from './base-api.service';

interface RawAuthResponse {
  token?: string;
  accessToken?: string;
  userId?: number;
  username?: string;
  role?: string;
  refreshToken?: string;
  expiresIn?: number;
}

interface JwtPayload {
  exp?: number;
  username?: string;
  sub?: string;
  role?: string;
  roles?: string[];
}

@Injectable({
  providedIn: 'root',
})
export class AuthService extends BaseApiService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly storageKey = 'fitsync.jwt';

  private readonly tokenSignal = signal<string | null>(this.readTokenFromStorage());
  private readonly identitySignal = signal<{ username?: string; role?: string } | null>(null);

  readonly isAuthenticated = computed<boolean>(() => {
    const token = this.tokenSignal();
    if (!token) {
      return false;
    }

    const decoded = this.decodeToken(token);
    return !this.isExpired(decoded?.exp);
  });

  readonly userIdentity = computed<UserIdentity | null>(() => {
    const identity = this.identitySignal();
    if (identity?.username) {
      return {
        username: identity.username,
        role: identity.role ?? 'USER',
      };
    }

    const token = this.tokenSignal();
    if (!token) {
      return null;
    }

    const decoded = this.decodeToken(token);
    if (!decoded) {
      return null;
    }

    return {
      username: (decoded.username ?? decoded.sub ?? 'member').trim(),
      role: (decoded.role ?? decoded.roles?.[0] ?? 'USER').trim(),
    };
  });

  login(payload: LoginRequest): Observable<AuthResponse> {
    return this.withFallback<RawAuthResponse>(API_ENDPOINTS.auth.login, (url) => this.http.post<RawAuthResponse>(url, payload)).pipe(
      map((response) => {
        const token = response.token ?? response.accessToken;
        if (!token) {
          throw new Error('Authentication token missing in login response.');
        }

        return {
          token,
          userId: response.userId,
          username: response.username,
          role: response.role,
          refreshToken: response.refreshToken,
          expiresIn: response.expiresIn,
        };
      }),
      tap((authResponse) => {
        this.persistToken(authResponse.token);
        this.identitySignal.set({
          username: authResponse.username,
          role: authResponse.role,
        });
      }),
      catchError((error) => this.handleError(error, 'Unable to authenticate user')),
    );
  }

  register(payload: RegisterRequest): Observable<void> {
    return this.withFallback(API_ENDPOINTS.auth.register, (url) => this.http.post<void>(url, payload)).pipe(
      catchError((error) => this.handleError(error, 'Unable to register user')),
    );
  }

  logout(navigate = true): void {
    this.identitySignal.set(null);
    this.persistToken(null);
    if (navigate) {
      void this.router.navigate(['/login']);
    }
  }

  getAuthToken(): string | null {
    return this.tokenSignal();
  }

  updateUserIdentity(identity: { username?: string; role?: string }): void {
    const current = this.identitySignal() ?? {};
    const username = identity.username?.trim() || current.username;
    const role = identity.role?.trim() || current.role;

    if (!username && !role) {
      return;
    }

    this.identitySignal.set({
      username,
      role,
    });
  }

  private readTokenFromStorage(): string | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }

    return globalThis.localStorage.getItem(this.storageKey);
  }

  private persistToken(token: string | null): void {
    this.tokenSignal.set(token);

    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    if (token) {
      globalThis.localStorage.setItem(this.storageKey, token);
      return;
    }

    globalThis.localStorage.removeItem(this.storageKey);
  }

  private decodeToken(token: string): JwtPayload | null {
    try {
      return jwtDecode<JwtPayload>(token);
    } catch {
      return null;
    }
  }

  private isExpired(exp?: number): boolean {
    if (!exp) {
      return true;
    }

    return Math.floor(Date.now() / 1000) >= exp;
  }
}
