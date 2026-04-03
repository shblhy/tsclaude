/**
 * 第1层：基础设施层 - TenantContext
 *
 * 核心职责：
 * - 多租户上下文
 * - 租户隔离
 * - 租户元数据管理
 */

export class TenantContext {
  private metadata = new Map<string, any>();

  constructor(private tenantId: string) {}

  getTenantId(): string {
    return this.tenantId;
  }

  set(key: string, value: any): void {
    this.metadata.set(key, value);
  }

  get(key: string): any {
    return this.metadata.get(key);
  }

  canAccess(tenantId: string): boolean {
    return this.tenantId === tenantId;
  }

  export(): { tenantId: string; metadata: Record<string, any> } {
    return {
      tenantId: this.tenantId,
      metadata: Object.fromEntries(this.metadata),
    };
  }
}
