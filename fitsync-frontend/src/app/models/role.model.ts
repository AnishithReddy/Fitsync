export enum Role {
  ADMIN = 'ADMIN',
  STAFF = 'STAFF',
  MEMBER = 'MEMBER',
  USER = 'USER',
}

export const ROLE_DISPLAY_NAMES: Record<Role, string> = {
  [Role.ADMIN]: 'Administrator',
  [Role.STAFF]: 'Staff',
  [Role.MEMBER]: 'Member',
  [Role.USER]: 'User',
};

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  [Role.ADMIN]: 'Full system access',
  [Role.STAFF]: 'Manage bookings and members',
  [Role.MEMBER]: 'View profile and bookings',
  [Role.USER]: 'Standard user access',
};