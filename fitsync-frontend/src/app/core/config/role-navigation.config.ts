import { Role } from '../../models/role.model';
import { NavItem } from '../../models/nav-item.model';

export interface RoleNavItem extends NavItem {
  visibleRoles?: Role[];
}

export const ROLE_BASED_NAV_ITEMS: RoleNavItem[] = [
  {
    label: 'Dashboard',
    icon: 'dashboard',
    route: '/dashboard',
    visibleRoles: [Role.ADMIN, Role.STAFF, Role.MEMBER, Role.USER],
  },
  {
    label: 'Members',
    icon: 'groups',
    route: '/members',
    visibleRoles: [Role.ADMIN, Role.STAFF],
  },
  {
    label: 'Equipment',
    icon: 'fitness_center',
    route: '/equipment',
    visibleRoles: [Role.ADMIN],
  },
  {
    label: 'Bookings',
    icon: 'event_note',
    route: '/bookings',
    visibleRoles: [Role.ADMIN, Role.STAFF, Role.MEMBER, Role.USER],
  },
  {
    label: 'Profile',
    icon: 'person',
    route: '/profile',
    visibleRoles: [Role.ADMIN, Role.STAFF, Role.MEMBER, Role.USER],
  },
  {
    label: 'Logout',
    icon: 'logout',
    action: 'logout',
    visibleRoles: [Role.ADMIN, Role.STAFF, Role.MEMBER, Role.USER],
  },
];

export const getNavItemsForRole = (role: Role | null): RoleNavItem[] => {
  if (!role) {
    return [];
  }

  return ROLE_BASED_NAV_ITEMS.filter(
    (item) => item.visibleRoles && item.visibleRoles.includes(role)
  );
};
