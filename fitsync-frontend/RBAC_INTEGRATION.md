# RBAC Integration Guide

## Quick Start

The role-based authorization system is now fully integrated into the FitSync frontend. Here's how to use it:

## 1. Automatic Features (No Code Needed)

### Sidebar Menu Filtering
- Sidebar automatically hides menu items based on user role
- Navigation items are filtered by role when component loads
- No additional configuration needed

### Navbar Role Display
- User role appears below username in navbar
- Updates reactively when role changes
- Shows display name (e.g., "Administrator", "Staff")

### Route Protection
- All protected routes automatically enforce role requirements
- Unauthorized access redirects to `/forbidden`
- Guards applied to:
  - `/dashboard` - All roles
  - `/bookings` - All roles
  - `/profile` - All roles
  - `/members` - Staff + Admin only
  - `/equipment` - Admin only

## 2. Using RoleService in Components

Inject the RoleService to check roles:

```typescript
import { inject } from '@angular/core';
import { RoleService } from '../../services/role.service';
import { Role } from '../../models/role.model';

export class MyComponent {
  private readonly roleService = inject(RoleService);

  // Computed properties for template
  readonly isAdmin = computed(() => this.roleService.isAdmin());
  readonly isStaff = computed(() => this.roleService.isStaff());
  readonly isMember = computed(() => this.roleService.isMember());
  readonly userRole = computed(() => this.roleService.userRole());

  // Methods for logic
  canEditMember(): boolean {
    return this.roleService.hasAnyRole(Role.ADMIN, Role.STAFF);
  }

  canDeleteEquipment(): boolean {
    return this.roleService.hasRole(Role.ADMIN);
  }

  // Check if has ALL roles
  isAdmin(): boolean {
    return this.roleService.hasAllRoles(Role.ADMIN);
  }
}
```

## 3. Using Role Directives in Templates

Import directives and use them to show/hide content:

```typescript
import { IfRoleDirective, IfNotRoleDirective, IfAllRolesDirective } from '../../core/config/role-based.directive';
import { Role } from '../../models/role.model';

@Component({
  imports: [IfRoleDirective, IfNotRoleDirective, IfAllRolesDirective],
  template: `
    <!-- Show for specific role -->
    <button *appIfRole="Role.ADMIN" (click)="deleteUser()">Delete User</button>

    <!-- Show for multiple roles -->
    <div *appIfRole="[Role.ADMIN, Role.STAFF]">
      Management section
    </div>

    <!-- Show if NOT this role -->
    <message *appIfNotRole="Role.ADMIN">
      You need admin access
    </message>

    <!-- Show only if has ALL specified roles -->
    <div *appIfAllRoles="[Role.ADMIN, Role.STAFF]">
      Super admin area
    </div>
  `
})
export class MyComponent {
  protected readonly Role = Role;
}
```

## 4. Protecting Routes Programmatically

In page route files, apply role guards:

```typescript
// pages/members/members.routes.ts
import { Routes } from '@angular/router';
import { staffGuard } from '../../guards/role.guard';

export const MEMBERS_ROUTES: Routes = [
  {
    path: '',
    component: MembersComponent,
    canActivate: [staffGuard],  // Already applied at app level
  },
  {
    path: ':id',
    component: MemberDetailComponent,
    canActivate: [staffGuard],
  },
  {
    path: ':id/edit',
    component: MemberEditComponent,
    canActivate: [staffGuard],
  },
];
```

## 5. Creating Role-Specific Pages

Example: Create different views based on role

```typescript
export class DashboardComponent {
  private readonly roleService = inject(RoleService);

  readonly adminView = computed(() => this.roleService.isAdmin());
  readonly staffView = computed(() => this.roleService.isStaff());
  readonly memberView = computed(() => this.roleService.isMember());
}
```

```html
<div class="dashboard-container">
  <!-- Admin dashboard -->
  @if (adminView()) {
    <admin-dashboard-section />
  }

  <!-- Staff dashboard -->
  @if (staffView() && !adminView()) {
    <staff-dashboard-section />
  }

  <!-- Member dashboard -->
  @if (memberView() && !staffView()) {
    <member-dashboard-section />
  }
</div>
```

## 6. API Integration

Always check role before making sensitive API calls:

```typescript
export class MemberService {
  private readonly roleService = inject(RoleService);
  private readonly http = inject(HttpClient);

  deleteMember(id: number): Observable<void> {
    // Check role before API call
    if (!this.roleService.hasRole(Role.ADMIN)) {
      throw new Error('Only admins can delete members');
    }

    return this.http.delete<void>(`/api/members/${id}`);
  }

  updateMember(id: number, data: any): Observable<MemberResponse> {
    // Staff can update, but not admin-specific fields
    if (!this.roleService.hasAnyRole(Role.ADMIN, Role.STAFF)) {
      throw new Error('Only staff can update members');
    }

    return this.http.put<MemberResponse>(`/api/members/${id}`, data);
  }
}
```

## 7. Testing Role-Based Features

```typescript
// Example test component
describe('RoleBasedFeature', () => {
  let component: MyComponent;
  let fixture: ComponentFixture<MyComponent>;
  let roleService: RoleService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyComponent],
      providers: [RoleService, AuthService, HttpClient],
    }).compileComponents();

    fixture = TestBed.createComponent(MyComponent);
    component = fixture.componentInstance;
    roleService = TestBed.inject(RoleService);
  });

  it('should show admin content when user is admin', () => {
    // Mock role as admin
    spyOn(roleService, 'isAdmin').and.returnValue(true);
    fixture.detectChanges();

    const adminContent = fixture.debugElement.query(By.css('[data-test="admin-content"]'));
    expect(adminContent).toBeTruthy();
  });

  it('should hide admin content for non-admin', () => {
    // Mock role as member
    spyOn(roleService, 'isAdmin').and.returnValue(false);
    fixture.detectChanges();

    const adminContent = fixture.debugElement.query(By.css('[data-test="admin-content"]'));
    expect(adminContent).toBeFalsy();
  });
});
```

## 8. Role Guard Usage Reference

```typescript
import {
  adminGuard,           // ADMIN only
  staffGuard,           // STAFF and ADMIN
  memberGuard,          // All authenticated users
  createRoleGuard,      // Create custom guard
} from '../../guards/role.guard';

// In routes
{
  path: 'admin-panel',
  canActivate: [adminGuard],  // Only ADMIN
  component: AdminPanelComponent,
},
{
  path: 'staff-tools',
  canActivate: [staffGuard],  // ADMIN or STAFF
  component: StaffToolsComponent,
},
{
  path: 'user-profile',
  canActivate: [memberGuard], // Any authenticated user
  component: ProfileComponent,
},
```

## 9. Role Service Methods Reference

```typescript
// Get current role (null if not authenticated)
roleService.userRole()

// Check specific role
roleService.hasRole(Role.ADMIN)           // true only if ADMIN
roleService.hasRole(Role.STAFF)           // true only if STAFF
roleService.hasRole(Role.MEMBER)          // true only if MEMBER

// Check any of multiple roles
roleService.hasAnyRole(Role.ADMIN, Role.STAFF)  // true if ADMIN or STAFF

// Check all roles (useful for multi-role checks)
roleService.hasAllRoles(Role.ADMIN)       // Same as hasRole

// Check route access
roleService.canAccessRoute([Role.ADMIN])  // Same as hasAnyRole

// Computed properties
roleService.isAdmin()                     // Computed<boolean>
roleService.isStaff()                     // Computed<boolean> (STAFF or ADMIN)
roleService.isMember()                    // Computed<boolean>
```

## 10. Common Patterns

### Pattern 1: Role-Based Button Visibility
```html
<button 
  *appIfRole="Role.ADMIN"
  (click)="deleteItem()">
  Delete
</button>

<button 
  *appIfRole="[Role.ADMIN, Role.STAFF]"
  (click)="editItem()">
  Edit
</button>
```

### Pattern 2: Admin-Only Sections
```html
<section *appIfRole="Role.ADMIN" class="admin-panel">
  <h2>Administration</h2>
  <!-- admin-specific content -->
</section>
```

### Pattern 3: Role-Based Conditional Routing
```typescript
navigateBasedOnRole(): void {
  const role = this.roleService.userRole();
  switch (role) {
    case Role.ADMIN:
      this.router.navigate(['/admin-dashboard']);
      break;
    case Role.STAFF:
      this.router.navigate(['/staff-dashboard']);
      break;
    case Role.MEMBER:
      this.router.navigate(['/member-dashboard']);
      break;
  }
}
```

### Pattern 4: Progressive Disclosure
```html
<!-- Everyone sees this -->
<div>Dashboard</div>

<!-- STAFF and ADMIN see this -->
<section *appIfRole="[Role.STAFF, Role.ADMIN]">
  <div>Booking Management</div>
</section>

<!-- ADMIN only -->
<section *appIfRole="Role.ADMIN">
  <div>System Settings</div>
</section>
```

## Troubleshooting

### Issue: Menu items not filtering by role
- **Solution**: Ensure JWT token contains `role` or `roles[0]` claim
- **Check**: Inspect navbar to see if role displays correctly

### Issue: Route guards not working
- **Solution**: Ensure guards are applied in app.routes.ts
- **Check**: Try accessing protected route, should redirect to /forbidden

### Issue: Role directive not showing/hiding
- **Solution**: Import directive in component and make Role available
- **Check**: Use `protected readonly Role = Role;` in component class

### Issue: RoleService returns null for role
- **Solution**: Check if user is authenticated and JWT is valid
- **Check**: Role should extract from JWT or identity signal

## Support

For issues or questions about RBAC implementation:
1. Check RBAC_DOCUMENTATION.md for detailed information
2. Review example components using role features
3. Verify JWT token contains proper role claim
4. Check browser console for any errors
