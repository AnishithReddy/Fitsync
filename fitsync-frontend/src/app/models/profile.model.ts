export interface UserProfile {
  id?: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  avatarUrl?: string;
  role?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface UpdateProfileRequest {
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface ChangePasswordFormValue extends ChangePasswordRequest {
  confirmPassword: string;
}

export interface ChangePasswordResponse {
  success?: boolean;
  message?: string;
}

export interface AvatarUploadResponse {
  url: string;
  message?: string;
}
