/**
 * 第3层：服务层 - 权限审计日志写入器
 *
 * 对应 Claude Code 权限系统的决策记录
 * 追踪每次工具调用的权限决策（ALLOW/DENY），支持审计和分析
 */

export enum AuditDecision {
  ALLOW = "allow",
  DENY = "deny",
}

export interface AuditEntry {
  tool: string;
  input: unknown;
  decision: AuditDecision;
  mode: string;
  reason?: string;
  timestamp: Date;
}

export interface RecordOptions {
  tool: string;
  input: unknown;
  decision: AuditDecision;
  mode: string;
  reason?: string;
}

export class PermissionAuditTrailWriter {
  private _entries: AuditEntry[] = [];

  get entries(): AuditEntry[] {
    return this._entries;
  }

  get denyCount(): number {
    return this._entries.filter((e) => e.decision === AuditDecision.DENY).length;
  }

  get allowCount(): number {
    return this._entries.filter((e) => e.decision === AuditDecision.ALLOW).length;
  }

  get mostDeniedTool(): string | null {
    const denials = this._entries.filter((e) => e.decision === AuditDecision.DENY);
    if (denials.length === 0) return null;
    const counts = new Map<string, number>();
    for (const e of denials) {
      counts.set(e.tool, (counts.get(e.tool) ?? 0) + 1);
    }
    let maxCount = 0;
    let maxTool: string | null = null;
    for (const [tool, count] of counts) {
      if (count > maxCount) {
        maxCount = count;
        maxTool = tool;
      }
    }
    return maxTool;
  }

  record(opts: RecordOptions): void {
    this._entries.push({
      tool: opts.tool,
      input: opts.input,
      decision: opts.decision,
      mode: opts.mode,
      reason: opts.reason,
      timestamp: new Date(),
    });
  }

  filterByDecision(decision: AuditDecision): AuditEntry[] {
    return this._entries.filter((e) => e.decision === decision);
  }

  filterByTool(tool: string): AuditEntry[] {
    return this._entries.filter((e) => e.tool === tool);
  }

  clear(): void {
    this._entries = [];
  }

  export(): AuditEntry[] {
    return this._entries.map((e) => ({ ...e }));
  }
}
