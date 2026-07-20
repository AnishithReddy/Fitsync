import { Role } from './role.model';

export type NavAction = 'logout';

export interface NavItem {
  label: string;
  icon: string;
  route?: string;
  action?: NavAction;
  visibleRoles?: Role[];
}
