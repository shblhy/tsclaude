/**
 * 第3层：业务逻辑层 - 成本效率分析器
 *
 * 综合分析会话的成本和效率指标：
 * - 总费用和单位费用（每次 API 调用、每次工具调用、每用户请求）
 * - 缓存命中率
 * - 工具错误率
 * - 优化建议
 */

/** 会话指标输入 */
export interface SessionMetrics {
  totalInputTokens: number;
  totalOutputTokens: number;
  cacheReadTokens: number;
  cacheCreationTokens: number;
  apiCalls: number;
  toolCalls: number;
  toolErrors: number;
  userRequests: number;
  elapsedMs: number;
}

/** 分析结果 */
export interface CostAnalysis {
  totalCost: number;
  costPerApiCall: number;
  costPerToolCall: number;
  costPerRequest: number;
  tokensPerRequest: number;
  cacheHitRatio: number;
  toolErrorRate: number;
  suggestions: string[];
}

/** 模型定价（美元/百万 token） */
interface Pricing {
  input: number;
  output: number;
  cacheRead: number;
  cacheCreation: number;
}

const PRICING: Record<string, Pricing> = {
  sonnet: { input: 3, output: 15, cacheRead: 0.30, cacheCreation: 3.75 },
  opus:   { input: 15, output: 75, cacheRead: 1.50, cacheCreation: 18.75 },
  haiku:  { input: 0.25, output: 1.25, cacheRead: 0.03, cacheCreation: 0.30 },
};

export class CostEfficiencyAnalyzer {
  /** 分析会话指标 */
  static analyze(metrics: SessionMetrics, model: string): CostAnalysis {
    const pricing = findPricing(model);
    const M = 1_000_000;

    // 计算总费用
    const regularInput = Math.max(0, metrics.totalInputTokens - metrics.cacheReadTokens - metrics.cacheCreationTokens);
    const totalCost =
      (regularInput / M) * pricing.input +
      (metrics.totalOutputTokens / M) * pricing.output +
      (metrics.cacheReadTokens / M) * pricing.cacheRead +
      (metrics.cacheCreationTokens / M) * pricing.cacheCreation;

    // 单位费用
    const costPerApiCall = metrics.apiCalls > 0 ? totalCost / metrics.apiCalls : 0;
    const costPerToolCall = metrics.toolCalls > 0 ? totalCost / metrics.toolCalls : 0;
    const costPerRequest = metrics.userRequests > 0 ? totalCost / metrics.userRequests : 0;

    // 每请求 tokens
    const totalTokens = metrics.totalInputTokens + metrics.totalOutputTokens;
    const tokensPerRequest = metrics.userRequests > 0 ? Math.round(totalTokens / metrics.userRequests) : 0;

    // 缓存命中率
    const cacheHitRatio = metrics.totalInputTokens > 0
      ? metrics.cacheReadTokens / metrics.totalInputTokens
      : 0;

    // 工具错误率
    const toolErrorRate = metrics.toolCalls > 0
      ? metrics.toolErrors / metrics.toolCalls
      : 0;

    // 生成优化建议
    const suggestions = generateSuggestions(metrics, cacheHitRatio, toolErrorRate, tokensPerRequest);

    return {
      totalCost,
      costPerApiCall,
      costPerToolCall,
      costPerRequest,
      tokensPerRequest,
      cacheHitRatio,
      toolErrorRate,
      suggestions,
    };
  }

  /** 格式化分析报告 */
  static format(metrics: SessionMetrics, model: string): string {
    const a = this.analyze(metrics, model);
    const lines: string[] = [];

    lines.push('成本效率分析');
    lines.push('');
    lines.push(`  总费用:             $${a.totalCost.toFixed(4)}`);
    lines.push(`  每次 API 调用:      $${a.costPerApiCall.toFixed(4)}`);
    lines.push(`  每次工具调用:       $${a.costPerToolCall.toFixed(4)}`);
    lines.push(`  每用户请求:         $${a.costPerRequest.toFixed(4)}`);
    lines.push('');
    lines.push(`  每请求 tokens:      ${a.tokensPerRequest.toLocaleString()}`);
    lines.push(`  缓存命中率:         ${(a.cacheHitRatio * 100).toFixed(1)}%`);
    lines.push(`  工具错误率:         ${(a.toolErrorRate * 100).toFixed(1)}%`);

    if (a.suggestions.length > 0) {
      lines.push('');
      lines.push('优化建议:');
      for (const s of a.suggestions) {
        lines.push(`  - ${s}`);
      }
    }

    return lines.join('\n');
  }
}

function findPricing(model: string): Pricing {
  const lower = model.toLowerCase();
  if (lower.includes('opus')) return PRICING.opus;
  if (lower.includes('haiku')) return PRICING.haiku;
  return PRICING.sonnet;
}

function generateSuggestions(
  metrics: SessionMetrics,
  cacheHitRatio: number,
  toolErrorRate: number,
  tokensPerRequest: number,
): string[] {
  const suggestions: string[] = [];

  // 低缓存命中率
  if (metrics.apiCalls >= 3 && cacheHitRatio < 0.2) {
    suggestions.push('缓存命中率较低（<20%），确保系统提示词使用了 cache_control 标记');
  }

  // 高工具错误率
  if (metrics.toolCalls >= 5 && toolErrorRate > 0.25) {
    suggestions.push(`工具错误率较高（${(toolErrorRate * 100).toFixed(0)}%），检查常见失败的工具调用并优化提示词`);
  }

  // 每请求 token 过多
  if (metrics.userRequests >= 2 && tokensPerRequest > 50000) {
    suggestions.push('每请求 token 消耗较高，考虑使用 /compact 压缩上下文');
  }

  // API 调用次数远多于用户请求（过多工具循环）
  if (metrics.userRequests > 0 && metrics.apiCalls / metrics.userRequests > 5) {
    suggestions.push('API 调用轮数较多，可能存在不必要的工具循环');
  }

  return suggestions;
}
