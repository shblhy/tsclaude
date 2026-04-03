/**
 * 第1层：基础设施层 - RBAC
 *
 * 核心职责：
 * - 角色权限管理
 * - 访问控制
 * - 权限检查
 */

export class RBAC {
  private roles = new Map<string, Set<string>>();
  private userRoles = new Map<string, Set<string>>();

  addRole(role: string, permissions: string[]): void {
    if (!this.roles.has(role)) {
      this.roles.set(role, new Set());
    }
    permissions.forEach(p => this.roles.get(role)!.add(p));
  }

  assignRole(userId: string, role: string): void {
    if (!this.roles.has(role)) {
      throw new Error(`Role ${role} does not exist`);
    }
    if (!this.userRoles.has(userId)) {
      this.userRoles.set(userId, new Set());
    }
    this.userRoles.get(userId)!.add(role);
  }

  revokeRole(userId: string, role: string): void {
    this.userRoles.get(userId)?.delete(role);
  }

  hasPermission(userId: string, permission: string): boolean {
    const roles = this.userRoles.get(userId);
    if (!roles) return false;

    for (const role of roles) {
      const permissions = this.roles.get(role);
      if (permissions?.has(permission)) return true;
    }
    return false;
  }

  getUserRoles(userId: string): string[] {
    return Array.from(this.userRoles.get(userId) || []);
  }
}
