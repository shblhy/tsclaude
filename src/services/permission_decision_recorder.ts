/**
 * PermissionDecisionRecorder - 权限决策记录器
 *
 * 对应 Claude Code 的 denialTracking.ts
 * 记录所有权限决策（允许/拒绝）用于：
 * 1. 审计日志：跟踪哪些操作被允许/拒绝
 * 2. 策略调整：分析最频繁被拒绝的工具
 * 3. 诊断：帮助用户理解权限配置效果
 *
 * 对应 Claude Code 权限决策流程末尾的「记录决策 + 更新 denialTracking」步骤
 */

/** 决策类型 */
export enum DecisionType {
  Allow = 'allow',
  Deny = 'deny',
}

/** 决策来源 */
export type DecisionSource =
  | 'user'      // 用户交互式确认
  | 'always'    // 用户选择「总是允许」
  | 'rule'      // 匹配 allow/deny 规则
  | 'auto'      // auto 模式分类器判定
  | 'policy'    // MDM 策略强制
  | 'default';  // 默认行为

/** 权限决策记录 */
export interface PermissionDecision {
  /** 工具名称 */
  tool: string;
  /** 工具输入参数 */
  input: Record<string, unknown>;
  /** 决策结果 */
  decision: DecisionType;
  /** 决策来源 */
  source: DecisionSource;
  /** 命中的规则（如有） */
  ruleMatched?: string;
  /** 记录时间戳（自动填充） */
  timestamp?: number;
}

/** 工具拒绝统计 */
export interface ToolDenialCount {
  tool: string;
  count: number;
}

/** 总统计 */
export interface DecisionStats {
  total: number;
  allows: number;
  denials: number;
}

/**
 * PermissionDecisionRecorder
 *
 * 内存中的权限决策日志，按会话生命周期维护。
 */
export class PermissionDecisionRecorder {
  private decisions: Required<PermissionDecision>[] = [];

  /**
   * 记录一条权限决策
   */
  record(decision: PermissionDecision): void {
    this.decisions.push({
      ...decision,
      timestamp: decision.timestamp ?? Date.now(),
      ruleMatched: decision.ruleMatched ?? '',
    });
  }

  /**
   * 获取所有记录
   */
  getAll(): Required<PermissionDecision>[] {
    return [...this.decisions];
  }

  /**
   * 获取所有拒绝决策
   */
  getDenials(): Required<PermissionDecision>[] {
    return this.decisions.filter(d => d.decision === DecisionType.Deny);
  }

  /**
   * 获取所有允许决策
   */
  getAllows(): Required<PermissionDecision>[] {
    return this.decisions.filter(d => d.decision === DecisionType.Allow);
  }

  /**
   * 获取特定工具的拒绝记录
   */
  getDenialsForTool(toolName: string): Required<PermissionDecision>[] {
    return this.decisions.filter(
      d => d.tool === toolName && d.decision === DecisionType.Deny
    );
  }

  /**
   * 获取被拒绝次数最多的工具列表（降序）
   * @param limit 最多返回几条，默认 10
   */
  getMostDeniedTools(limit = 10): ToolDenialCount[] {
    const counts = new Map<string, number>();
    for (const d of this.decisions) {
      if (d.decision === DecisionType.Deny) {
        counts.set(d.tool, (counts.get(d.tool) ?? 0) + 1);
      }
    }
    return [...counts.entries()]
      .map(([tool, count]) => ({ tool, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);
  }

  /**
   * 检查某工具是否有过「总是允许」的决策记录
   */
  hasAlwaysAllowedDecision(toolName: string): boolean {
    return this.decisions.some(
      d => d.tool === toolName && d.decision === DecisionType.Allow && d.source === 'always'
    );
  }

  /**
   * 获取统计摘要
   */
  getStats(): DecisionStats {
    const allows = this.decisions.filter(d => d.decision === DecisionType.Allow).length;
    const denials = this.decisions.filter(d => d.decision === DecisionType.Deny).length;
    return { total: this.decisions.length, allows, denials };
  }

  /**
   * 清除所有记录
   */
  clear(): void {
    this.decisions = [];
  }
}
