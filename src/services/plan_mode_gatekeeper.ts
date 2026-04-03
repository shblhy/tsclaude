/**
 * PlanModeGatekeeper - Plan 模式写操作守门人
 *
 * 在 plan 模式下拦截所有写操作工具调用，只允许只读工具执行。
 * 对应 Claude Code 中 `permissionMode: "plan"` 的工具过滤逻辑。
 */

const DEFAULT_READ_ONLY_TOOLS = [
  'Read', 'Glob', 'Grep', 'ListFiles', 'WebFetch', 'WebSearch',
  'NotebookRead', 'AgentRead', 'Task',
];

export interface PlanModeGatekeeperOptions {
  readOnlyTools?: string[];
}

export interface GatekeeperStats {
  allowed: number;
  blocked: number;
}

export class PlanModeGatekeeper {
  private active: boolean = false;
  private readonly readOnlyTools: Set<string>;
  private _allowed: number = 0;
  private _blocked: number = 0;

  constructor(options: PlanModeGatekeeperOptions = {}) {
    this.readOnlyTools = new Set(options.readOnlyTools ?? DEFAULT_READ_ONLY_TOOLS);
  }

  /** 启用 plan 模式 */
  enable(): void {
    this.active = true;
  }

  /** 禁用 plan 模式 */
  disable(): void {
    this.active = false;
  }

  /** 当前是否处于 plan 模式 */
  isPlanMode(): boolean {
    return this.active;
  }

  /** 判断工具是否被允许执行 */
  allow(toolName: string): boolean {
    const permitted = !this.active || this.readOnlyTools.has(toolName);
    if (permitted) {
      this._allowed++;
    } else {
      this._blocked++;
    }
    return permitted;
  }

  /** 不允许时抛出异常 */
  checkAndThrow(toolName: string): void {
    if (!this.allow(toolName)) {
      // 回滚统计（checkAndThrow 已在 allow 中计入）
      throw new Error(
        `Tool "${toolName}" is not allowed in plan mode. Only read-only tools are permitted.`
      );
    }
  }

  /** 返回被拦截的原因，允许时返回 null */
  blockedReason(toolName: string): string | null {
    if (!this.active || this.readOnlyTools.has(toolName)) {
      return null;
    }
    return `Tool "${toolName}" is blocked in plan mode`;
  }

  /** 统计数据 */
  stats(): GatekeeperStats {
    return { allowed: this._allowed, blocked: this._blocked };
  }
}
