/**
 * 第3层：业务逻辑层 - 上下文预算分配器
 *
 * 对应 Claude Code 的 context_window_manager.ts（精简版）。
 * 将最大上下文窗口按比例分配给：
 *   - 系统提示（systemBudget）
 *   - 工具 Schema（toolBudget）
 *   - 对话历史（historyBudget）
 *   - 保留 token（reservedBudget，用于响应生成）
 */

export interface BudgetConfig {
  /** 模型最大上下文窗口（token 数） */
  maxTokens: number;
  /** 对话历史占比，默认 0.65 */
  historyRatio?: number;
  /** 工具 Schema 占比，默认 0.15 */
  toolRatio?: number;
  /** 系统提示占比，默认 0.10 */
  systemRatio?: number;
  /** 保留 token 占比（供输出使用），默认 0.10 */
  reservedRatio?: number;
}

export interface AllocateInput {
  /** 实际系统提示 token 数 */
  systemTokens: number;
  /** 实际工具 Schema token 数 */
  toolSchemaTokens: number;
}

export interface AllocationResult {
  historyBudget: number;
  toolBudget: number;
  systemBudget: number;
  reservedBudget: number;
}

export interface UsageState {
  historyUsed: number;
}

const DEFAULT_RATIOS = {
  historyRatio: 0.65,
  toolRatio: 0.15,
  systemRatio: 0.10,
  reservedRatio: 0.10,
};

/**
 * ContextBudgetAllocator
 *
 * allocate() 将 maxTokens 按比例分配给各层级，同时确保
 * systemBudget >= 实际 systemTokens，toolBudget >= 实际 toolSchemaTokens。
 */
export class ContextBudgetAllocator {
  private readonly maxTokens: number;
  private readonly historyRatio: number;
  private readonly toolRatio: number;
  private readonly systemRatio: number;
  private readonly reservedRatio: number;

  constructor(config: BudgetConfig) {
    const {
      maxTokens,
      historyRatio = DEFAULT_RATIOS.historyRatio,
      toolRatio = DEFAULT_RATIOS.toolRatio,
      systemRatio = DEFAULT_RATIOS.systemRatio,
      reservedRatio = DEFAULT_RATIOS.reservedRatio,
    } = config;

    const sum = historyRatio + toolRatio + systemRatio + reservedRatio;
    if (Math.abs(sum - 1.0) > 0.001) {
      throw new Error(`Ratios must sum to 1.0, got ${sum.toFixed(3)}`);
    }

    this.maxTokens = maxTokens;
    this.historyRatio = historyRatio;
    this.toolRatio = toolRatio;
    this.systemRatio = systemRatio;
    this.reservedRatio = reservedRatio;
  }

  /**
   * 根据实际 token 使用量分配预算。
   * 若实际使用超出比例分配，会从 historyBudget 中扣除差额。
   */
  allocate(input: AllocateInput): AllocationResult {
    const systemBudget = Math.max(
      Math.floor(this.maxTokens * this.systemRatio),
      input.systemTokens
    );
    const toolBudget = Math.max(
      Math.floor(this.maxTokens * this.toolRatio),
      input.toolSchemaTokens
    );
    const reservedBudget = Math.floor(this.maxTokens * this.reservedRatio);
    const historyBudget = this.maxTokens - systemBudget - toolBudget - reservedBudget;

    return { historyBudget, toolBudget, systemBudget, reservedBudget };
  }

  /** 判断历史 token 用量是否已超出历史预算 */
  isOverBudget(allocation: AllocationResult, usage: UsageState): boolean {
    return usage.historyUsed > allocation.historyBudget;
  }

  /** 历史预算剩余量（可为负，表示已超支） */
  remainingHistory(allocation: AllocationResult, historyUsed: number): number {
    return allocation.historyBudget - historyUsed;
  }
}
