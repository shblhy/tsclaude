/**
 * 第3层：服务层 - Effort 级别管理器
 *
 * 对应 Claude Code 的 src/utils/effort.ts
 *
 * 核心职责：
 * - 定义 effort 级别（low/medium/high/max）
 * - 映射级别到 thinking budget_tokens
 * - 解析和验证用户输入
 * - 管理当前会话的 effort 状态
 */

export type EffortLevel = 'low' | 'medium' | 'high' | 'max';

export const EFFORT_LEVELS: readonly EffortLevel[] = ['low', 'medium', 'high', 'max'];

/** 级别到 budget_tokens 的映射 */
const EFFORT_BUDGETS: Record<EffortLevel, number> = {
  low: 1024,
  medium: 4096,
  high: 10240,
  max: 32768,
};

/** 级别描述 */
const EFFORT_DESCRIPTIONS: Record<EffortLevel, string> = {
  low: '快速响应，最少思考',
  medium: '平衡速度与质量',
  high: '深入思考，更高质量',
  max: '最大思考预算，适合复杂任务',
};

/** 判断是否为有效的 effort 级别 */
export function isEffortLevel(value: string): value is EffortLevel {
  return (EFFORT_LEVELS as readonly string[]).includes(value);
}

/** 解析用户输入为 effort 级别（大小写不敏感） */
export function parseEffortLevel(input: string): EffortLevel | undefined {
  const trimmed = input.trim().toLowerCase();
  if (isEffortLevel(trimmed)) return trimmed;
  return undefined;
}

/** 获取级别对应的 budget_tokens */
export function getEffortBudget(level: EffortLevel): number {
  return EFFORT_BUDGETS[level];
}

/** 获取级别描述 */
export function getEffortDescription(level: EffortLevel): string {
  return EFFORT_DESCRIPTIONS[level];
}

/**
 * Effort 级别管理器
 * 管理当前会话的 thinking effort 状态
 */
export class EffortManager {
  private level: EffortLevel | undefined;

  /** 获取当前级别（undefined 表示使用模型默认） */
  getCurrentLevel(): EffortLevel | undefined {
    return this.level;
  }

  /** 设置 effort 级别 */
  setLevel(level: EffortLevel): void {
    this.level = level;
  }

  /** 重置为默认（无 effort 设置） */
  reset(): void {
    this.level = undefined;
  }

  /** 获取对应的 thinking 配置（可直接传给 QueryEngine.setThinking） */
  getThinkingConfig(): { type: 'enabled'; budget_tokens: number } | undefined {
    if (!this.level) return undefined;
    return {
      type: 'enabled',
      budget_tokens: EFFORT_BUDGETS[this.level],
    };
  }

  /** 格式化当前状态 */
  formatStatus(): string {
    if (!this.level) {
      return 'Effort: 默认（未设置）';
    }
    const budget = EFFORT_BUDGETS[this.level];
    const desc = EFFORT_DESCRIPTIONS[this.level];
    return `Effort: ${this.level} (budget: ${budget} tokens) - ${desc}`;
  }
}
