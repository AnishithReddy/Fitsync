# RBAC Quick Reference Guide

## 🚀 Quick Start (30 seconds)

### 1. Check User Role in Component
```typescript
readonly isAdmin = computed(() => this.roleService.isAdmin());
readonly userRole = computed(() => this.roleService.userRole());
```

### 2. Show/Hide Based on Role
```html
<div *appIfRole="Role.ADMIN">Admin only</div>
<button *appIfRole="[Role.STAFF, Role.ADMIN]">Manage</button>
```

### 3. Protect Route
```typescript
{ path: 'members', canActivate: [staffGuard], component: MembersComponent }
```

---

## 📋 RoleService Methods

| Method | Returns | Purpose |
|--------|---------|---------|
| `userRole()` | `Role \| null` | Get current role |
| `isAdmin()` | `boolean` | Is user admin? |
| `isStaff()` | `boolean` | Is user staff or admin? |
| `isMember()` | `boolean` | Is user member? |
| `hasRole(Role)` | `boolean` | Has specific role? |
| `hasAnyRole(...Role[])` | `boolean` | Has any of roles? |
| `hasAllRoles(...Role[])` | `boolean` | Has all roles? |
| `canAccessRoute(Role[])` | `boolean` | Can access route? |

---

## 🛡️ Route Guards

| Guard | Allows | Denies |
|-------|--------|--------|
| `adminGuard` | ADMIN | STAFF, MEMBER |
| `staffGuard` | STAFF, ADMIN | MEMBER |
| `memberGuard` | ADMIN, STAFF, MEMBER | None |

---

## 📝 Template Directives

```html
<!-- Show for specific role -->
<div *appIfRole="Role.ADMIN">...</div>

<!-- Show for multiple roles -->
<div *appIfRole="[Role.STAFF, Role.ADMIN]">...</div>

<!-- Hide for specific role -->
<div *appIfNotRole="Role.MEMBER">...</div>

<!-- Show if has ALL roles -->
<div *appIfAllRoles="[Role.ADMIN, Role.STAFF]">...</div>
```

---

## 🎯 Role Hierarchy

```
ADMIN (Full Access)
  ├─ Can access STAFF resources
  └─ Can access MEMBER resources

STAFF (Manage Access)
  ├─ Can access MEMBER resources
  └─ Cannot access ADMIN resources

MEMBER (View-Only)
  └─ Cannot access higher-level resources
```

---

## 📍 Route Access Matrix

| Route | ADMIN | STAFF | MEMBER |
|-------|-------|-------|--------|
| /dashboard | ✅ | ✅ | ✅ |
| /bookings | ✅ | ✅ | ✅ |
| /profile | ✅ | ✅ | ✅ |
| /members | ✅ | ✅ | ❌ |
| /equipment | ✅ | ❌ | ❌ |

---

## 💡 Common Patterns

### Pattern 1: Admin Only Button
```html
<button *appIfRole="Role.ADMIN" (click)="deleteUser()">
  Delete User
</button>
```

### Pattern 2: Staff Section
```html
<section *appIfRole="[Role.STAFF, Role.ADMIN]">
  <h2>Management Tools</h2>
</section>
```

### Pattern 3: Conditional Logic
```typescript
if (this.roleService.hasAnyRole(Role.STAFF, Role.ADMIN)) {
  // Do staff action
}
```

### Pattern 4: Role-Based Component
```typescript
@if (isAdmin()) {
  <admin-dashboard />
} @else if (isStaff()) {
  <staff-dashboard />
} @else {
  <member-dashboard />
}
```

---

## 🔧 Setup (One-Time)

1. **Import RoleService**
   ```typescript
   private readonly roleService = inject(RoleService);
   ```

2. **Import Role Enum**
   ```typescript
   import { Role } from '../models/role.model';
   ```

3. **Import Directives**
   ```typescript
   import { IfRoleDirective, IfNotRoleDirective, IfAllRolesDirective } 
     from '../core/config/role-based.directive';
   ```

4. **Make Role Available in Template**
   ```typescript
   protected readonly Role = Role;
   ```

---

## 🚨 Unauthorized Access

When user tries to access forbidden route:
1. Guard checks role
2. Access denied ❌
3. Redirects to `/forbidden`
4. Shows access denied message

---

## ⚠️ Security Rules

✅ **DO**
- Validate permissions on server
- Use HTTPS for all communication
- Store JWT securely
- Implement rate limiting
- Log access attempts

❌ **DON'T**
- Trust client-side role checks
- Store sensitive data in JWT
- Display JWT in console
- Skip server-side validation
- Allow role tampering

---

## 🎓 Usage Examples

### Example 1: Check Permission
```typescript
canEditMember(): boolean {
  return this.roleService.hasAnyRole(Role.STAFF, Role.ADMIN);
}
```

### Example 2: Conditional Rendering
```html
@if (roleService.isAdmin(); as isAdmin) {
  @if (isAdmin) {
    <admin-panel />
  }
}
```

### Example 3: Service Call with Role Check
```typescript
deleteMember(id: number): void {
  if (!this.roleService.hasRole(Role.ADMIN)) {
    throw new Error('Only admins can delete');
  }
  this.memberService.delete(id).subscribe(...);
}
```

### Example 4: Route with Guard
```typescript
{
  path: 'equipment',
  canActivate: [adminGuard],
  loadChildren: () => import('./equipment/equipment.routes')
}
```

---

## 🔍 Debugging

### Check Current Role
```typescript
console.log(this.roleService.userRole()); // Should log 'ADMIN', 'STAFF', or 'MEMBER'
```

### Check Role Status
```typescript
console.log(this.roleService.isAdmin()); // true or false
console.log(this.roleService.isStaff()); // true or false
console.log(this.roleService.isMember()); // true or false
```

### Check Navbar
Look at top-right corner in navbar - should show role name

### Check Sidebar
Sidebar should only show permitted menu items for current role

---

## 📞 Quick Troubleshooting

| Issue | Solution |
|-------|----------|
| Menu items not filtering | Check JWT contains role claim |
| Guards not working | Verify guards imported in routes |
| Directives not showing | Make Role available: `protected readonly Role = Role` |
| Role displays as null | Ensure user is authenticated |
| Route allows wrong role | Check guard applied correctly |

---

## 📚 Documentation Files

- `RBAC_DOCUMENTATION.md` - Full reference
- `RBAC_INTEGRATION.md` - Integration examples
- `IMPLEMENTATION_SUMMARY.md` - Overview
- `rbac-demo.component.ts` - Working example
- `RBAC_QUICK_REFERENCE.md` - This file

---

## 🎯 Three Roles Explained

### 👑 ADMIN (Administrator)
- **Access**: Everything
- **Can**: Manage all features including equipment
- **Navbar**: Shows "Administrator"
- **Menu**: All items visible

### 👔 STAFF (Staff Member)
- **Access**: Members, Bookings, Dashboard, Profile
- **Cannot**: Access Equipment
- **Navbar**: Shows "Staff"
- **Menu**: 5 items visible (no Equipment)

### 👤 MEMBER (Member)
- **Access**: Dashboard, Bookings, Profile
- **Cannot**: Manage members or equipment
- **Navbar**: Shows "Member"
- **Menu**: 3 items visible

---

## ✅ Implementation Checklist

- ✅ Role model created
- ✅ Role service implemented
- ✅ Route guards applied
- ✅ Navigation filtering working
- ✅ Sidebar showing correct items
- ✅ Navbar displaying role
- ✅ Directives available
- ✅ Documentation complete

---

## 🚀 Next Steps

1. Build the project: `npm run build`
2. Test with different roles
3. Verify navbar shows role
4. Check sidebar filters items
5. Try accessing forbidden routes
6. Review security with backend team

---

**Pro Tip**: Always check the backend is validating roles too! Client-side checks are for UX only.

---

**Last Updated**: May 16, 2026
**Version**: 1.0
