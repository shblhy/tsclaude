/**
 * 多模型路由器
 *
 * 根据任务复杂度自动选择合适的模型层级（haiku/sonnet/opus），
 * 在响应质量和成本之间取得最优平衡。
 *
 * 复杂度评分依据：
 * - 消息长度（字符数）
 * - 关键词：架构/设计/分析/重构/安全 → 高复杂度
 * - 任务类型：简单问答/读写 → 低复杂度
 * - 特定触发词：bug/fix/修复 → 中等复杂度
 */

/** 模型层级 */
export type ModelTier = 'haiku' | 'sonnet' | 'opus';

/** 路由决策结果 */
export interface RoutingDecision {
  /** 选择的模型层级 */
  tier: ModelTier;
  /** 实际模型 ID */
  model: string;
  /** 复杂度分数（0-100） */
  complexityScore: number;
  /** 路由原因描述 */
  reason: string;
  /** 是否为强制指定（forceModel）*/
  forced: boolean;
}

/** 路由选项 */
export interface RoutingOptions {
  /** 强制使用指定层级（覆盖自动路由） */
  forceModel?: ModelTier;
}

/** 模型配置 */
export interface ModelConfig {
  haiku: string;
  sonnet: string;
  opus: string;
}

/** 默认模型配置 */
const DEFAULT_MODELS: ModelConfig = {
  haiku: 'claude-haiku-4-5',
  sonnet: 'claude-sonnet-4-5',
  opus: 'claude-opus-4-5',
};

/** 高复杂度触发词（→ opus 倾向） */
const HIGH_COMPLEXITY_KEYWORDS = [
  '架构', '设计', 'design', 'architecture',
  '分布式', 'distributed', '微服务', 'microservice',
  '安全', 'security', '加密', 'encrypt',
  '重构', 'refactor', '优化', 'optimize',
  '分析', 'analyze', '评估', 'evaluate',
  '系统', 'system', '全套', '方案', 'solution',
  '性能瓶颈', 'bottleneck', '链路追踪', 'tracing',
];

/** 中等复杂度触发词（→ sonnet 倾向） */
const MEDIUM_COMPLEXITY_KEYWORDS = [
  'bug', 'fix', '修复', '重构', 'refactor',
  '实现', 'implement', '功能', 'feature',
  '测试', 'test', '调试', 'debug',
  '认证', 'authentication', '权限', 'permission',
  '数据库', 'database', 'sql', 'api',
  '接口', 'interface', '模块', 'module',
];

/** 简单任务触发词（→ haiku 倾向） */
const SIMPLE_KEYWORDS = [
  '读取', 'read', '查看', 'view', '显示', 'show',
  '你好', 'hi', 'hello', '谢谢', 'thanks',
  '什么是', 'what is', '解释', 'explain',
  '列出', 'list', '搜索', 'search',
];

/**
 * 计算文本的复杂度分数（0-100）
 */
function computeComplexityScore(text: string): number {
  const lower = text.toLowerCase();
  let score = 0;

  // 1. 基础分：文本长度（长文本更复杂）
  const charCount = text.length;
  if (charCount > 500) score += 40;
  else if (charCount > 200) score += 25;
  else if (charCount > 100) score += 15;
  else if (charCount > 50) score += 8;
  else score += 2;

  // 2. 高复杂度关键词（每匹配一个加分，最多加 3 次）
  let highHits = 0;
  for (const kw of HIGH_COMPLEXITY_KEYWORDS) {
    if (lower.includes(kw)) {
      score += 15;
      highHits++;
      if (highHits >= 3) break;
    }
  }

  // 3. 中等复杂度关键词
  let mediumHits = 0;
  for (const kw of MEDIUM_COMPLEXITY_KEYWORDS) {
    if (lower.includes(kw)) mediumHits++;
  }
  score += Math.min(mediumHits * 5, 20);

  // 4. 简单任务关键词（减分）
  for (const kw of SIMPLE_KEYWORDS) {
    if (lower.includes(kw) && charCount < 30) {
      score -= 10;
      break;
    }
  }

  return Math.max(0, Math.min(100, score));
}

/**
 * 根据复杂度分数确定模型层级
 */
function scoreToTier(score: number): { tier: ModelTier; reason: string } {
  if (score >= 60) {
    return { tier: 'opus', reason: `复杂度高 (${score}/100)，使用最强模型` };
  } else if (score >= 25) {
    return { tier: 'sonnet', reason: `中等复杂度 (${score}/100)，使用标准模型` };
  } else {
    return { tier: 'haiku', reason: `简单任务 (${score}/100)，使用快速模型` };
  }
}

/**
 * 快捷路由函数（使用默认配置）
 */
export function routeToModel(text: string, options?: RoutingOptions): RoutingDecision {
  return new ModelRouter().route(text, options);
}

/**
 * 多模型路由器
 */
export class ModelRouter {
  private models: ModelConfig;

  constructor(models: Partial<ModelConfig> = {}) {
    this.models = { ...DEFAULT_MODELS, ...models };
  }

  /**
   * 为给定文本选择最合适的模型
   *
   * @param text 用户输入文本
   * @param options 路由选项
   * @returns 路由决策
   */
  route(text: string, options?: RoutingOptions): RoutingDecision {
    // 强制指定覆盖自动路由
    if (options?.forceModel) {
      const tier = options.forceModel;
      return {
        tier,
        model: this.models[tier],
        complexityScore: this._score(text),
        reason: `强制使用 ${tier} 模型`,
        forced: true,
      };
    }

    const score = this._score(text);
    const { tier, reason } = scoreToTier(score);

    return {
      tier,
      model: this.models[tier],
      complexityScore: score,
      reason,
      forced: false,
    };
  }

  private _score(text: string): number {
    return computeComplexityScore(text);
  }
}
