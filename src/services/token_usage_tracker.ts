/**
 * 第3层：业务逻辑层 - Token 使用量跟踪器
 *
 * 累计跟踪整个会话的 token 消耗：
 * - 每轮 input/output/cacheRead/cacheCreation tokens
 * - 累计总量、平均值
 * - 按模型定价估算费用
 * - 格式化输出（支持 /usage 命令）
 */

/** 单轮 token 用量 */
export interface TurnUsage {
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
  cacheCreationTokens: number;
  timestamp: number;
}

/** 记录时的输入（可省略 cache 字段） */
interface UsageInput {
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens?: number;
  cacheCreationTokens?: number;
}

/** 模型定价（美元/百万 token） */
interface ModelPricing {
  input: number;
  output: number;
  cacheRead: number;
  cacheCreation: number;
}

const PRICING: Record<string, ModelPricing> = {
  sonnet: { input: 3, output: 15, cacheRead: 0.30, cacheCreation: 3.75 },
  opus:   { input: 15, output: 75, cacheRead: 1.50, cacheCreation: 18.75 },
  haiku:  { input: 0.25, output: 1.25, cacheRead: 0.03, cacheCreation: 0.30 },
};

export class TokenUsageTracker {
  private _turns: TurnUsage[] = [];

  /** 记录一轮 API 调用的 token 用量 */
  recordTurn(usage: UsageInput): void {
    this._turns.push({
      inputTokens: usage.inputTokens,
      outputTokens: usage.outputTokens,
      cacheReadTokens: usage.cacheReadTokens ?? 0,
      cacheCreationTokens: usage.cacheCreationTokens ?? 0,
      timestamp: Date.now(),
    });
  }

  totalInputTokens(): number {
    return this._turns.reduce((s, t) => s + t.inputTokens, 0);
  }

  totalOutputTokens(): number {
    return this._turns.reduce((s, t) => s + t.outputTokens, 0);
  }

  totalCacheReadTokens(): number {
    return this._turns.reduce((s, t) => s + t.cacheReadTokens, 0);
  }

  totalCacheCreationTokens(): number {
    return this._turns.reduce((s, t) => s + t.cacheCreationTokens, 0);
  }

  /** 总 token 数 = input + output（cache 是 input 的子集） */
  totalTokens(): number {
    return this.totalInputTokens() + this.totalOutputTokens();
  }

  turnCount(): number {
    return this._turns.length;
  }

  /** 获取所有轮次记录的副本 */
  turns(): TurnUsage[] {
    return this._turns.map(t => ({ ...t }));
  }

  avgInputTokens(): number {
    return this._turns.length === 0 ? 0 : Math.round(this.totalInputTokens() / this._turns.length);
  }

  avgOutputTokens(): number {
    return this._turns.length === 0 ? 0 : Math.round(this.totalOutputTokens() / this._turns.length);
  }

  /** 按模型估算费用（美元） */
  estimateCost(model: string): number {
    const pricing = findPricing(model);
    const M = 1_000_000;

    const totalInput = this.totalInputTokens();
    const cacheRead = this.totalCacheReadTokens();
    const cacheCreation = this.totalCacheCreationTokens();
    const output = this.totalOutputTokens();

    // 非缓存的输入 token = 总 input - cacheRead - cacheCreation
    const regularInput = Math.max(0, totalInput - cacheRead - cacheCreation);

    return (
      (regularInput / M) * pricing.input +
      (output / M) * pricing.output +
      (cacheRead / M) * pricing.cacheRead +
      (cacheCreation / M) * pricing.cacheCreation
    );
  }

  /** 清空所有记录 */
  reset(): void {
    this._turns = [];
  }

  /** 格式化摘要（用于 /usage 命令） */
  formatSummary(model: string): string {
    if (this._turns.length === 0) {
      return 'Token 使用量：暂无 API 调用记录（0 轮）';
    }

    const cost = this.estimateCost(model);
    const lines: string[] = [];

    lines.push(`Token 使用量（${this.turnCount()} 轮 API 调用）`);
    lines.push('');
    lines.push(`  输入 tokens:        ${fmt(this.totalInputTokens())}`);
    lines.push(`  输出 tokens:        ${fmt(this.totalOutputTokens())}`);
    lines.push(`  缓存读取 tokens:    ${fmt(this.totalCacheReadTokens())}`);
    lines.push(`  缓存创建 tokens:    ${fmt(this.totalCacheCreationTokens())}`);
    lines.push(`  总计:               ${fmt(this.totalTokens())}`);
    lines.push('');
    lines.push(`  平均输入/轮:        ${fmt(this.avgInputTokens())}`);
    lines.push(`  平均输出/轮:        ${fmt(this.avgOutputTokens())}`);
    lines.push('');
    lines.push(`  预估费用:           $${cost.toFixed(4)}`);

    return lines.join('\n');
  }
}

/** 查找模型定价 */
function findPricing(model: string): ModelPricing {
  const lower = model.toLowerCase();
  if (lower.includes('opus')) return PRICING.opus;
  if (lower.includes('haiku')) return PRICING.haiku;
  return PRICING.sonnet; // 默认 sonnet
}

/** 格式化数字（千分位） */
function fmt(n: number): string {
  return n.toLocaleString('en-US');
}
