/**
 * 第3层：服务层 - 费用追踪器
 *
 * 对应 Claude Code 的 cost-tracker.ts
 *
 * 核心职责：
 * - 累计追踪每次 API 调用的 token 用量
 * - 按模型计算 USD 费用（含 cache 折扣）
 * - 格式化输出费用摘要
 */

export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
  cacheCreationTokens: number;
}

export interface ModelTokenUsage extends TokenUsage {
  costUSD: number;
  apiCalls: number;
}

export interface ModelPricing {
  inputPerMillion: number;
  outputPerMillion: number;
  cacheReadPerMillion?: number;
  cacheCreationPerMillion?: number;
}

/** 模型定价表（USD per million tokens） */
export const MODEL_PRICING: Record<string, ModelPricing> = {
  // Claude 4.x / 4.5 / 4.6 系列
  'opus': {
    inputPerMillion: 15,
    outputPerMillion: 75,
    cacheReadPerMillion: 1.5,
    cacheCreationPerMillion: 18.75,
  },
  'sonnet': {
    inputPerMillion: 3,
    outputPerMillion: 15,
    cacheReadPerMillion: 0.3,
    cacheCreationPerMillion: 3.75,
  },
  'haiku': {
    inputPerMillion: 0.8,
    outputPerMillion: 4,
    cacheReadPerMillion: 0.08,
    cacheCreationPerMillion: 1,
  },
  // 具体模型名映射
  'claude-opus-4-6':   { inputPerMillion: 15, outputPerMillion: 75, cacheReadPerMillion: 1.5, cacheCreationPerMillion: 18.75 },
  'claude-sonnet-4-6': { inputPerMillion: 3, outputPerMillion: 15, cacheReadPerMillion: 0.3, cacheCreationPerMillion: 3.75 },
  'claude-haiku-4-5':  { inputPerMillion: 0.8, outputPerMillion: 4, cacheReadPerMillion: 0.08, cacheCreationPerMillion: 1 },
  'claude-3-5-sonnet-20241022': { inputPerMillion: 3, outputPerMillion: 15, cacheReadPerMillion: 0.3, cacheCreationPerMillion: 3.75 },
  'claude-3-5-haiku-20241022': { inputPerMillion: 0.8, outputPerMillion: 4, cacheReadPerMillion: 0.08, cacheCreationPerMillion: 1 },
};

/** 根据模型名查找定价（支持模糊匹配） */
function getPricing(model: string): ModelPricing {
  // 精确匹配
  if (MODEL_PRICING[model]) return MODEL_PRICING[model];

  // 模糊匹配：检查是否包含 opus/sonnet/haiku
  const lower = model.toLowerCase();
  if (lower.includes('opus')) return MODEL_PRICING['opus'];
  if (lower.includes('sonnet')) return MODEL_PRICING['sonnet'];
  if (lower.includes('haiku')) return MODEL_PRICING['haiku'];

  // 默认使用 sonnet 定价
  return MODEL_PRICING['sonnet'];
}

/** 格式化费用值 */
export function formatCostValue(cost: number): string {
  if (cost > 0.5) {
    return `$${(Math.round(cost * 100) / 100).toFixed(2)}`;
  }
  return `$${cost.toFixed(4)}`;
}

/** 格式化 token 数量 */
function formatTokens(count: number): string {
  if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
  if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
  return String(count);
}

export class CostTracker {
  private modelUsage = new Map<string, ModelTokenUsage>();
  private totalApiCalls = 0;
  private startTime = Date.now();

  /** 添加一次 API 调用的 token 用量 */
  addUsage(model: string, usage: TokenUsage): void {
    this.totalApiCalls++;

    const pricing = getPricing(model);
    const cost =
      (usage.inputTokens / 1_000_000) * pricing.inputPerMillion +
      (usage.outputTokens / 1_000_000) * pricing.outputPerMillion +
      (usage.cacheReadTokens / 1_000_000) * (pricing.cacheReadPerMillion ?? pricing.inputPerMillion * 0.1) +
      (usage.cacheCreationTokens / 1_000_000) * (pricing.cacheCreationPerMillion ?? pricing.inputPerMillion * 1.25);

    const existing = this.modelUsage.get(model);
    if (existing) {
      existing.inputTokens += usage.inputTokens;
      existing.outputTokens += usage.outputTokens;
      existing.cacheReadTokens += usage.cacheReadTokens;
      existing.cacheCreationTokens += usage.cacheCreationTokens;
      existing.costUSD += cost;
      existing.apiCalls++;
    } else {
      this.modelUsage.set(model, {
        ...usage,
        costUSD: cost,
        apiCalls: 1,
      });
    }
  }

  /** 获取总 token 用量 */
  getTotalTokens(): TokenUsage {
    let inputTokens = 0;
    let outputTokens = 0;
    let cacheReadTokens = 0;
    let cacheCreationTokens = 0;

    for (const usage of this.modelUsage.values()) {
      inputTokens += usage.inputTokens;
      outputTokens += usage.outputTokens;
      cacheReadTokens += usage.cacheReadTokens;
      cacheCreationTokens += usage.cacheCreationTokens;
    }

    return { inputTokens, outputTokens, cacheReadTokens, cacheCreationTokens };
  }

  /** 获取总 USD 费用 */
  getTotalCostUSD(): number {
    let total = 0;
    for (const usage of this.modelUsage.values()) {
      total += usage.costUSD;
    }
    return total;
  }

  /** 获取 API 调用次数 */
  getApiCallCount(): number {
    return this.totalApiCalls;
  }

  /** 获取按模型分类的用量 */
  getModelUsage(): Record<string, ModelTokenUsage> {
    const result: Record<string, ModelTokenUsage> = {};
    for (const [model, usage] of this.modelUsage) {
      result[model] = { ...usage };
    }
    return result;
  }

  /** 获取会话时长（毫秒） */
  getDuration(): number {
    return Date.now() - this.startTime;
  }

  /** 重置所有追踪数据 */
  reset(): void {
    this.modelUsage.clear();
    this.totalApiCalls = 0;
    this.startTime = Date.now();
  }

  /** 格式化费用摘要 */
  formatCost(): string {
    const total = this.getTotalTokens();
    const cost = this.getTotalCostUSD();
    const duration = this.getDuration();
    const lines: string[] = [];

    lines.push(`  费用: ${formatCostValue(cost)}`);
    lines.push(`  API 调用: ${this.totalApiCalls} 次`);
    lines.push(`  会话时长: ${formatDuration(duration)}`);
    lines.push(`  Token 用量:`);
    lines.push(`    输入(input): ${formatTokens(total.inputTokens)}`);
    lines.push(`    输出(output): ${formatTokens(total.outputTokens)}`);
    if (total.cacheReadTokens > 0) {
      lines.push(`    缓存读取(cache read): ${formatTokens(total.cacheReadTokens)}`);
    }
    if (total.cacheCreationTokens > 0) {
      lines.push(`    缓存写入(cache write): ${formatTokens(total.cacheCreationTokens)}`);
    }

    // 按模型分类
    if (this.modelUsage.size > 1) {
      lines.push(`  按模型:`);
      for (const [model, usage] of this.modelUsage) {
        const shortName = model.length > 30 ? model.slice(0, 27) + '...' : model;
        lines.push(`    ${shortName}: ${formatTokens(usage.inputTokens)} in / ${formatTokens(usage.outputTokens)} out (${formatCostValue(usage.costUSD)})`);
      }
    }

    return lines.join('\n');
  }
}

/** 格式化时长 */
function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (minutes < 60) return `${minutes}m ${secs}s`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins}m`;
}
