/**
 * LLMCapabilityDegradationGuard - LLM 模型能力降级守卫
 * 根据当前模型的实际能力声明，判断是否需要降级处理，
 * 对应 Claude Code V2.0 多 LLM 后端支持方案中的能力降级策略
 */

export interface LLMCapabilities {
  toolUse: boolean;
  extendedThinking: boolean;
  promptCache: boolean;
  contextWindow: number;
  streaming: boolean;
}

type CapabilityKey = keyof Omit<LLMCapabilities, 'contextWindow'>;
type FallbackStrategy = 'prompt-based' | 'skip' | 'disable-cache-detection' | 'polling' | 'none';

const FALLBACK_MAP: Record<CapabilityKey, FallbackStrategy> = {
  toolUse: 'prompt-based',
  extendedThinking: 'skip',
  promptCache: 'disable-cache-detection',
  streaming: 'polling',
};

const LARGE_CONTEXT_THRESHOLD = 128000;
const STANDARD_COMPACT_THRESHOLD = 0.85;
const REDUCED_COMPACT_THRESHOLD = 0.65;

export class LLMCapabilityDegradationGuard {
  private readonly caps: LLMCapabilities;

  constructor(capabilities: LLMCapabilities) {
    this.caps = capabilities;
  }

  /**
   * 检查指定能力是否受支持
   */
  supports(key: keyof LLMCapabilities): boolean {
    const value = this.caps[key];
    if (typeof value === 'boolean') return value;
    if (typeof value === 'number') return value > 0;
    return false;
  }

  /**
   * 返回所有未支持的能力名称列表
   */
  degradedCapabilities(): CapabilityKey[] {
    const keys: CapabilityKey[] = ['toolUse', 'extendedThinking', 'promptCache', 'streaming'];
    return keys.filter(k => !this.caps[k]);
  }

  /**
   * 为指定缺失能力推荐降级策略
   */
  fallbackStrategy(key: keyof LLMCapabilities): FallbackStrategy {
    if (key === 'contextWindow') return 'none';
    return FALLBACK_MAP[key as CapabilityKey] ?? 'none';
  }

  /**
   * 根据上下文窗口大小推荐 Auto Compact 触发阈值
   */
  recommendedCompactThreshold(): number {
    return this.caps.contextWindow >= LARGE_CONTEXT_THRESHOLD
      ? STANDARD_COMPACT_THRESHOLD
      : REDUCED_COMPACT_THRESHOLD;
  }
}
