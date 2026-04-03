/**
 * 第5层：基础设施层 - 模型能力注册表
 *
 * 对应 Claude Code 的 model_registry.ts（扩展版）。
 * 功能：
 * 1. 声明式注册模型能力（contextWindow / tool_use / thinking / cache）
 * 2. 按 provider 过滤模型列表
 * 3. 特性查询（supportsFeature）
 * 4. 模型别名解析
 */

export interface ModelCapability {
  modelId: string;
  provider: 'anthropic' | 'openai' | 'google' | 'local';
  contextWindow: number;
  maxOutputTokens: number;
  supportsToolUse: boolean;
  supportsExtendedThinking: boolean;
  supportsPromptCache: boolean;
}

export type ModelFeature = 'tool_use' | 'extended_thinking' | 'prompt_cache';

/** 模型别名映射 */
const ALIASES: Record<string, string> = {
  'claude-sonnet-4-5':      'claude-sonnet-4-5',
  'claude-opus-4':          'claude-opus-4-5',
  'claude-haiku':           'claude-haiku-4-5',
  'claude-3-5-sonnet':      'claude-3-5-sonnet-20241022',
  'claude-3-7-sonnet':      'claude-3-7-sonnet-20250219',
  'claude-opus-4-5':        'claude-opus-4-5',
  'claude-haiku-4-5':       'claude-haiku-4-5',
  'claude-sonnet-4-5-20251201': 'claude-sonnet-4-5-20251201',
};

/** 内置默认模型能力声明 */
const DEFAULT_MODELS: ModelCapability[] = [
  {
    modelId: 'claude-3-5-sonnet-20241022',
    provider: 'anthropic',
    contextWindow: 200_000,
    maxOutputTokens: 8192,
    supportsToolUse: true,
    supportsExtendedThinking: false,
    supportsPromptCache: true,
  },
  {
    modelId: 'claude-3-7-sonnet-20250219',
    provider: 'anthropic',
    contextWindow: 200_000,
    maxOutputTokens: 16_000,
    supportsToolUse: true,
    supportsExtendedThinking: true,
    supportsPromptCache: true,
  },
  {
    modelId: 'claude-opus-4-5',
    provider: 'anthropic',
    contextWindow: 200_000,
    maxOutputTokens: 32_000,
    supportsToolUse: true,
    supportsExtendedThinking: true,
    supportsPromptCache: true,
  },
  {
    modelId: 'claude-sonnet-4-5',
    provider: 'anthropic',
    contextWindow: 200_000,
    maxOutputTokens: 16_000,
    supportsToolUse: true,
    supportsExtendedThinking: false,
    supportsPromptCache: true,
  },
  {
    modelId: 'claude-haiku-4-5',
    provider: 'anthropic',
    contextWindow: 200_000,
    maxOutputTokens: 8192,
    supportsToolUse: true,
    supportsExtendedThinking: false,
    supportsPromptCache: true,
  },
  {
    modelId: 'gpt-4o',
    provider: 'openai',
    contextWindow: 128_000,
    maxOutputTokens: 16_384,
    supportsToolUse: true,
    supportsExtendedThinking: false,
    supportsPromptCache: false,
  },
  {
    modelId: 'gpt-4o-mini',
    provider: 'openai',
    contextWindow: 128_000,
    maxOutputTokens: 16_384,
    supportsToolUse: true,
    supportsExtendedThinking: false,
    supportsPromptCache: false,
  },
];

export class ModelCapabilityRegistry {
  private readonly models = new Map<string, ModelCapability>();

  /** 创建包含内置默认模型的注册表 */
  static withDefaults(): ModelCapabilityRegistry {
    const reg = new ModelCapabilityRegistry();
    for (const m of DEFAULT_MODELS) {
      reg.register(m);
    }
    return reg;
  }

  /** 注册一个模型能力声明（覆盖已有的） */
  register(cap: ModelCapability): void {
    this.models.set(cap.modelId, cap);
  }

  /** 按 modelId 精确获取，不存在返回 null */
  get(modelId: string): ModelCapability | null {
    return this.models.get(modelId) ?? null;
  }

  /**
   * 解析模型 ID（支持别名）。
   * 优先直接匹配，其次查 ALIASES 表。
   */
  resolve(modelIdOrAlias: string): ModelCapability | null {
    const direct = this.models.get(modelIdOrAlias);
    if (direct) return direct;
    const canonical = ALIASES[modelIdOrAlias];
    if (canonical) return this.models.get(canonical) ?? null;
    return null;
  }

  /** 查询模型是否支持某个特性 */
  supportsFeature(modelId: string, feature: ModelFeature): boolean {
    const cap = this.resolve(modelId);
    if (!cap) return false;
    switch (feature) {
      case 'tool_use':           return cap.supportsToolUse;
      case 'extended_thinking':  return cap.supportsExtendedThinking;
      case 'prompt_cache':       return cap.supportsPromptCache;
    }
  }

  /** 按 provider 过滤模型列表 */
  listByProvider(provider: ModelCapability['provider']): ModelCapability[] {
    return [...this.models.values()].filter(m => m.provider === provider);
  }
}
