# Role-Based Access Control (RBAC) Documentation

## Overview

This FitSync frontend implements a complete role-based access control system with three distinct roles:

- **ADMIN**: Full system access including member and equipment management
- **STAFF**: Can manage bookings and members
- **MEMBER**: Can only view their profile and bookings

## Architecture

### Key Components

#### 1. Role Model (`models/role.model.ts`)
Defines the role enum and display names:
```typescript
export enum Role {
  ADMIN = 'ADMIN',
  STAFF = 'STAFF',
  MEMBER = 'MEMBER',
}
```

#### 2. Role Service (`services/role.service.ts`)
Core service for role checking with reactive signals:
```typescript
readonly userRole = computed<Role | null>()  // Current user's role
readonly isAdmin = computed<boolean>()        // Quick admin check
readonly isStaff = computed<boolean>()        // Admin or Staff
readonly isMember = computed<boolean>()       // Member role

// Methods for permission checks
hasRole(role: Role): boolean
hasAnyRole(...roles: Role[]): boolean
hasAllRoles(...roles: Role[]): boolean
canAccessRoute(requiredRoles: Role[]): boolean
```

#### 3. Role Guards (`guards/role.guard.ts`)
Route protection guards for different roles:
```typescript
adminGuard          // Requires ADMIN role only
staffGuard          // Requires STAFF or ADMIN
memberGuard         // Requires any role (all can access)
```

#### 4. Role-Based Navigation (`core/config/role-navigation.config.ts`)
Navigation configuration with role visibility:
```typescript
export const ROLE_BASED_NAV_ITEMS: RoleNavItem[] = [
  {
    label: 'Dashboard',
    icon: 'dashboard',
    route: '/dashboard',
    visibleRoles: [Role.ADMIN, Role.STAFF, Role.MEMBER],
  },
  // ... more items
];

export const getNavItemsForRole(role: Role | null): RoleNavItem[]
```

## Usage

### 1. Route Protection

In `app.routes.ts`, apply role guards to protected routes:

```typescript
{
  path: 'members',
  title: 'Members | FitSync',
  canActivate: [staffGuard],  // Only STAFF and ADMIN can access
  loadChildren: () => import('./pages/members/members.routes').then(m => m.MEMBERS_ROUTES),
}
```

### 2. Component-Level Role Checks

Use `RoleService` in components:

```typescript
export class MyComponent {
  private readonly roleService = inject(RoleService);

  readonly isAdmin = computed(() => this.roleService.isAdmin());
  readonly userRole = computed(() => this.roleService.userRole());
  
  someAction() {
    if (this.roleService.hasRole(Role.ADMIN)) {
      // Admin-only action
    }
  }
}
```

### 3. Template-Level Role Checks

Use role directives in templates:

```html
<!-- Show only for specific role -->
<div *appIfRole="Role.ADMIN">Admin content only</div>

<!-- Show for multiple roles -->
<div *appIfRole="[Role.STAFF, Role.ADMIN]">Staff and Admin content</div>

<!-- Show except for specific role -->
<div *appIfNotRole="Role.MEMBER">Not for members</div>

<!-- Show for all specified roles -->
<div *appIfAllRoles="[Role.ADMIN, Role.STAFF]">Only if has ALL roles</div>
```

### 4. Navbar Role Display

The navbar automatically displays the user's role:
```
Username
Administrator  (or Staff, Member)
```

### 5. Dynamic Sidebar Filtering

The sidebar automatically filters menu items based on user role:

**ADMIN sees:**
- Dashboard
- Members
- Equipment
- Bookings
- Profile
- Logout

**STAFF sees:**
- Dashboard
- Members
- Bookings
- Profile
- Logout

**MEMBER sees:**
- Dashboard
- Bookings
- Profile
- Logout

## Role Hierarchy

The system implements role hierarchy:
- **ADMIN** > **STAFF** > **MEMBER**
- ADMIN can access all STAFF and MEMBER resources
- STAFF can access all MEMBER resources
- MEMBER can only access member-level resources

## JWT Token Decoding

The role is automatically extracted from the JWT token's `role` or `roles[0]` claim:

```typescript
// AuthService automatically extracts and validates role
readonly userIdentity = computed<UserIdentity | null>(() => {
  // ... decodes JWT and extracts role
  return {
    username: decoded.username,
    role: (decoded.role ?? decoded.roles?.[0] ?? 'USER').trim(),
  };
});
```

## Route Protection Matrix

| Route | ADMIN | STAFF | MEMBER |
|-------|-------|-------|--------|
| /dashboard | ✓ | ✓ | ✓ |
| /members | ✓ | ✓ | ✗ |
| /equipment | ✓ | ✗ | ✗ |
| /bookings | ✓ | ✓ | ✓ |
| /profile | ✓ | ✓ | ✓ |

## Unauthorized Access

When a user without proper role tries to access a protected route:
1. Route guard intercepts the request
2. Redirects to `/forbidden` page
3. User sees access denied message

## Integration with Existing Auth Flow

The RBAC system seamlessly integrates with the existing authentication:
1. User logs in with credentials
2. Backend returns JWT with role claim
3. `AuthService` decodes role from JWT
4. `RoleService` provides role-based checks
5. Guards and directives use role information

## Best Practices

1. **Always use route guards** for protected routes
2. **Use computed signals** for reactive role checks
3. **Filter navigation items** by role (automatic in sidebar)
4. **Provide fallback UI** for unauthorized access
5. **Don't hide sensitive operations** - always verify server-side too
6. **Test all role combinations** before deployment

## Security Considerations

⚠️ **Important**: Client-side role checks are for UX only. Always validate permissions on the server:
- Routes are protected by guards (good for UX)
- But API calls should always be authorized server-side
- User role from JWT can be tampered with locally
- Backend must independently verify all permissions

## Files Overview

### Core Files
- `models/role.model.ts` - Role enum and constants
- `services/role.service.ts` - Role permission logic
- `guards/role.guard.ts` - Route protection guards
- `core/config/role-navigation.config.ts` - Navigation configuration
- `core/config/role-based.directive.ts` - Structural directives

### Modified Files
- `models/auth.model.ts` - Extended UserIdentity with Role type
- `models/nav-item.model.ts` - Added visibleRoles property
- `app.routes.ts` - Added role guards to routes
- `layouts/dashboard-shell/dashboard-shell.component.ts` - Uses role-based nav config
- `layouts/sidebar/sidebar.component.ts` - Filters items by role
- `layouts/navbar/navbar.component.ts` - Displays user role

## Testing the RBAC System

### Manual Testing Steps

1. **Test ADMIN login:**
   - Login with admin credentials
   - Verify all menu items visible
   - Access /equipment (admin-only)
   - Verify navbar shows "Administrator"

2. **Test STAFF login:**
   - Login with staff credentials
   - Verify members and bookings visible, equipment hidden
   - Try accessing /equipment (should redirect to /forbidden)
   - Verify navbar shows "Staff"

3. **Test MEMBER login:**
   - Login with member credentials
   - Verify only dashboard, bookings, profile visible
   - Try accessing /members (should redirect to /forbidden)
   - Verify navbar shows "Member"

4. **Test role guard protection:**
   - Manually navigate to protected routes
   - Verify redirect to /forbidden for unauthorized roles
   - Verify appropriate role can access routes

### Authorization Flow Example

```
User logs in with JWT containing role: "STAFF"
           ↓
AuthService extracts role from JWT
           ↓
RoleService computes staff-level permissions
           ↓
Sidebar filters: Shows Dashboard, Members, Bookings, Profile
           ↓
Route guards: Blocks /equipment access, allows /members
           ↓
Navbar displays: "Staff" role
           ↓
Template directives: Show staff-only UI elements
```

## Extending the System

To add a new role:

1. Add to `Role` enum in `role.model.ts`
2. Add display name to `ROLE_DISPLAY_NAMES`
3. Create guards in `role.guard.ts` if needed
4. Update `ROLE_BASED_NAV_ITEMS` with visibility
5. Update route guards in `app.routes.ts`

Example: Adding TRAINER role
```typescript
// role.model.ts
export enum Role {
  ADMIN = 'ADMIN',
  STAFF = 'STAFF',
  TRAINER = 'TRAINER',  // NEW
  MEMBER = 'MEMBER',
}

// role.guard.ts
export const trainerGuard: CanActivateFn = createRoleGuard([Role.TRAINER, Role.ADMIN]);

// app.routes.ts
{
  path: 'training-sessions',
  canActivate: [trainerGuard],
  loadChildren: () => import('./pages/training-sessions/training-sessions.routes')...
}
```
