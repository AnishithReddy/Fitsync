import { environment } from '../../../environments/environment';

const joinUrl = (baseUrl: string, path: string): string => `${baseUrl}${path}`;

export const API_ENDPOINTS = {
  auth: {
    login: [
      joinUrl(environment.api.gateway, '/auth/login'),
      joinUrl(environment.api.authService, '/auth/login'),
      joinUrl(environment.api.gateway, '/api/auth/login'),
    ],
    register: [
      joinUrl(environment.api.gateway, '/auth/register'),
      joinUrl(environment.api.authService, '/auth/register'),
      joinUrl(environment.api.gateway, '/api/auth/register'),
    ],
    profile: [
      joinUrl(environment.api.gateway, '/auth/profile'),
      joinUrl(environment.api.gateway, '/api/profile'),
      joinUrl(environment.api.authService, '/auth/profile'),
      joinUrl(environment.api.authService, '/api/profile'),
    ],
    changePassword: [
      joinUrl(environment.api.gateway, '/auth/change-password'),
      joinUrl(environment.api.gateway, '/api/profile/password'),
      joinUrl(environment.api.authService, '/auth/change-password'),
      joinUrl(environment.api.authService, '/api/profile/password'),
    ],
    avatarUpload: [
      joinUrl(environment.api.gateway, '/auth/avatar'),
      joinUrl(environment.api.gateway, '/api/profile/avatar'),
      joinUrl(environment.api.authService, '/auth/avatar'),
      joinUrl(environment.api.authService, '/api/profile/avatar'),
    ],
  },
  members: {
    list: [
      joinUrl(environment.api.gateway, '/api/members'),
      joinUrl(environment.api.memberService, '/api/members'),
      joinUrl(environment.api.memberService, '/members'),
      joinUrl(environment.api.gateway, '/members'),
    ],
  },
  equipment: {
    list: [
      joinUrl(environment.api.gateway, '/api/equipment'),
      joinUrl(environment.api.equipmentService, '/api/equipment'),
      joinUrl(environment.api.equipmentService, '/equipment'),
      joinUrl(environment.api.gateway, '/equipment'),
    ],
  },
  bookings: {
    list: [
      joinUrl(environment.api.gateway, '/api/v1/bookings'),
      joinUrl(environment.api.bookingService, '/api/v1/bookings'),
      joinUrl(environment.api.gateway, '/api/bookings'),
      joinUrl(environment.api.bookingService, '/api/bookings'),
    ],
  },
};
