/**
 * 第3层：服务层 - Plan Mode 状态管理器
 *
 * 对应 Claude Code 的 permissionSetup.ts + bootstrap/state.ts 中的 plan mode 逻辑
 *
 * Plan Mode 是"先规划，再实现"的工作流：
 * - 进入时：只允许只读操作（探索代码库）
 * - 退出时：恢复原始权限模式，可以执行写操作
 *
 * 设计选择（简化版）：
 * - 不依赖全局状态，使用依赖注入
 * - prePlanMode 只保存模式名称，权限执行由 QueryEngine 通过 isActive() 检查
 */

export type PermissionMode = 'default' | 'acceptEdits' | 'bypassPermissions' | 'plan' | 'dontAsk';

export interface AllowedPrompt {
  tool: 'Bash';           // 目前只支持 Bash
  prompt: string;         // 语义描述，如 "run tests"
}

export class PlanModeManager {
  private active = false;
  private prePlanMode: PermissionMode | undefined;
  private plan: string | undefined;
  private allowedPrompts: AllowedPrompt[] = [];

  constructor(private readonly initialMode: PermissionMode = 'default') {}

  /** 当前是否在 plan mode 中 */
  isActive(): boolean {
    return this.active;
  }

  /** 进入 plan mode，保存当前模式 */
  enter(): void {
    if (this.active) return; // 已在 plan mode，幂等
    this.prePlanMode = this.initialMode;
    this.active = true;
  }

  /**
   * 退出 plan mode
   * @returns 恢复的 permission mode（即 prePlanMode）
   */
  exit(): PermissionMode {
    const restored = this.prePlanMode ?? this.initialMode;
    this.active = false;
    this.prePlanMode = undefined;
    this.plan = undefined;
    // allowedPrompts 退出后继续保留（供后续权限检查使用）
    return restored;
  }

  /** 获取进入 plan mode 之前的权限模式 */
  getPrePlanMode(): PermissionMode | undefined {
    return this.prePlanMode;
  }

  /** 设置计划内容（由 ExitPlanMode 工具或用户调用） */
  setPlan(content: string): void {
    this.plan = content;
  }

  /** 获取当前计划内容 */
  getPlan(): string | undefined {
    return this.plan;
  }

  /**
   * 设置 allowedPrompts（ExitPlanMode 调用时传入）
   * 这些 prompts 描述了实现阶段需要的 Bash 权限
   */
  setAllowedPrompts(prompts: AllowedPrompt[]): void {
    this.allowedPrompts = prompts;
  }

  /** 获取当前允许的 prompts */
  getAllowedPrompts(): AllowedPrompt[] {
    return this.allowedPrompts;
  }

  /**
   * 检查给定的 Bash 命令是否被 allowedPrompts 允许
   * （简化实现：基于语义描述的关键词匹配）
   */
  isCommandAllowed(command: string): boolean {
    if (this.allowedPrompts.length === 0) return false;

    const lowerCmd = command.toLowerCase();
    return this.allowedPrompts.some(p => {
      const keywords = p.prompt.toLowerCase().split(/\s+/);
      return keywords.some(kw => lowerCmd.includes(kw));
    });
  }
}
