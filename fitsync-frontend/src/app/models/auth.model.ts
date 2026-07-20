import { Role } from './role.model';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface AuthResponse {
  token: string;
  userId?: number;
  username?: string;
  role?: string;
  refreshToken?: string;
  expiresIn?: number;
}

export interface UserIdentity {
  username: string;
  role: string | Role;
}