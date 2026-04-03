/**
 * AuditLogger - 审计日志记录器
 *
 * 支持：
 * - 记录操作事件（who/what/when）
 * - 按用户/动作过滤查询
 * - 时间范围查询
 * - 导出审计条目
 */

export interface AuditEntry {
  id: string;
  timestamp: number;
  userId: string;
  action: string;
  resource?: string;
  details?: Record<string, unknown>;
  success: boolean;
}

export interface AuditQuery {
  userId?: string;
  action?: string;
  resource?: string;
  fromTime?: number;
  toTime?: number;
  onlyFailed?: boolean;
}

export class AuditLogger {
  private entries: AuditEntry[] = [];
  private counter = 0;

  /** 记录一条审计事件 */
  log(
    userId: string,
    action: string,
    options: {
      resource?: string;
      details?: Record<string, unknown>;
      success?: boolean;
    } = {}
  ): AuditEntry {
    const entry: AuditEntry = {
      id: `audit-${++this.counter}`,
      timestamp: Date.now(),
      userId,
      action,
      resource: options.resource,
      details: options.details,
      success: options.success ?? true,
    };
    this.entries.push(entry);
    return entry;
  }

  /** 查询审计记录 */
  query(q: AuditQuery = {}): AuditEntry[] {
    return this.entries.filter(e => {
      if (q.userId && e.userId !== q.userId) return false;
      if (q.action && e.action !== q.action) return false;
      if (q.resource && e.resource !== q.resource) return false;
      if (q.fromTime && e.timestamp < q.fromTime) return false;
      if (q.toTime && e.timestamp > q.toTime) return false;
      if (q.onlyFailed && e.success) return false;
      return true;
    });
  }

  /** 获取最近 n 条记录 */
  recent(n: number): AuditEntry[] {
    return this.entries.slice(-n);
  }

  /** 获取总记录数 */
  get count(): number {
    return this.entries.length;
  }

  /** 清空所有记录 */
  clear(): void {
    this.entries = [];
    this.counter = 0;
  }

  /** 导出所有记录（浅拷贝） */
  export(): AuditEntry[] {
    return [...this.entries];
  }
}
