export type Permission = string

export type Role = {
  name: string
  permissions: Permission[]
}

export class PermissionManager {
  private userPermissions = new Map<string, Set<Permission>>()
  private userRoles = new Map<string, Set<string>>()
  private roles = new Map<string, Role>()

  grant(userId: string, permission: Permission): void {
    if (!this.userPermissions.has(userId)) {
      this.userPermissions.set(userId, new Set())
    }
    this.userPermissions.get(userId)!.add(permission)
  }

  revoke(userId: string, permission: Permission): void {
    this.userPermissions.get(userId)?.delete(permission)
  }

  hasPermission(userId: string, permission: Permission): boolean {
    // Check direct permissions
    if (this.userPermissions.get(userId)?.has(permission)) {
      return true
    }

    // Check role permissions
    const roles = this.userRoles.get(userId)
    if (roles) {
      for (const roleName of roles) {
        const role = this.roles.get(roleName)
        if (role?.permissions.includes(permission)) {
          return true
        }
      }
    }

    return false
  }

  addRole(role: Role): void {
    this.roles.set(role.name, role)
  }

  assignRole(userId: string, roleName: string): void {
    if (!this.userRoles.has(userId)) {
      this.userRoles.set(userId, new Set())
    }
    this.userRoles.get(userId)!.add(roleName)
  }

  removeRole(userId: string, roleName: string): void {
    this.userRoles.get(userId)?.delete(roleName)
  }

  getPermissions(userId: string): Permission[] {
    const permissions = new Set<Permission>()

    // Add direct permissions
    const direct = this.userPermissions.get(userId)
    if (direct) {
      direct.forEach((p) => permissions.add(p))
    }

    // Add role permissions
    const roles = this.userRoles.get(userId)
    if (roles) {
      for (const roleName of roles) {
        const role = this.roles.get(roleName)
        if (role) {
          role.permissions.forEach((p) => permissions.add(p))
        }
      }
    }

    return Array.from(permissions)
  }
}
