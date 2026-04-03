/**
 * 第3层：服务层 - Anthropic LLM 提供商
 *
 * 对应 Claude Code 架构 V2.0 蓝图的 LLMProvider 接口实现
 * 封装 Anthropic API 的模型注册、能力查询、请求头构建
 */

export enum ProviderCapability {
  TOOL_USE = "tool_use",
  EXTENDED_THINKING = "extended_thinking",
  PROMPT_CACHE = "prompt_cache",
  STREAMING = "streaming",
  VISION = "vision",
}

export interface ModelDefinition {
  id: string;
  contextWindow: number;
  capabilities: ProviderCapability[];
}

export interface AnthropicProviderOptions {
  apiKey: string;
  apiVersion?: string;
}

const ANTHROPIC_MODELS: ModelDefinition[] = [
  {
    id: "claude-3-5-sonnet-20241022",
    contextWindow: 200000,
    capabilities: [
      ProviderCapability.TOOL_USE,
      ProviderCapability.PROMPT_CACHE,
      ProviderCapability.STREAMING,
      ProviderCapability.VISION,
    ],
  },
  {
    id: "claude-3-5-haiku-20241022",
    contextWindow: 200000,
    capabilities: [
      ProviderCapability.TOOL_USE,
      ProviderCapability.PROMPT_CACHE,
      ProviderCapability.STREAMING,
      ProviderCapability.VISION,
    ],
  },
  {
    id: "claude-3-7-sonnet-20250219",
    contextWindow: 200000,
    capabilities: [
      ProviderCapability.TOOL_USE,
      ProviderCapability.EXTENDED_THINKING,
      ProviderCapability.PROMPT_CACHE,
      ProviderCapability.STREAMING,
      ProviderCapability.VISION,
    ],
  },
  {
    id: "claude-opus-4-5",
    contextWindow: 200000,
    capabilities: [
      ProviderCapability.TOOL_USE,
      ProviderCapability.EXTENDED_THINKING,
      ProviderCapability.PROMPT_CACHE,
      ProviderCapability.STREAMING,
      ProviderCapability.VISION,
    ],
  },
  {
    id: "claude-sonnet-4-5",
    contextWindow: 200000,
    capabilities: [
      ProviderCapability.TOOL_USE,
      ProviderCapability.EXTENDED_THINKING,
      ProviderCapability.PROMPT_CACHE,
      ProviderCapability.STREAMING,
      ProviderCapability.VISION,
    ],
  },
];

// Alias map: short alias -> full model id
const MODEL_ALIASES: Record<string, string> = {
  "claude-sonnet-4-5": "claude-sonnet-4-5",
  "claude-opus-4-5": "claude-opus-4-5",
  "claude-3-7-sonnet": "claude-3-7-sonnet-20250219",
  "claude-3-5-sonnet": "claude-3-5-sonnet-20241022",
  "claude-3-5-haiku": "claude-3-5-haiku-20241022",
};

const DEFAULT_API_VERSION = "2023-06-01";
const DEFAULT_CONTEXT_WINDOW = 100000;

export class AnthropicProvider {
  private readonly apiKey: string;
  private readonly apiVersion: string;

  constructor(options: AnthropicProviderOptions) {
    this.apiKey = options.apiKey;
    this.apiVersion = options.apiVersion ?? DEFAULT_API_VERSION;
  }

  get name(): string {
    return "anthropic";
  }

  get models(): ModelDefinition[] {
    return ANTHROPIC_MODELS;
  }

  isKnownModel(modelId: string): boolean {
    return ANTHROPIC_MODELS.some((m) => m.id === modelId);
  }

  supportsCapability(modelId: string, capability: ProviderCapability): boolean {
    const model = ANTHROPIC_MODELS.find((m) => m.id === modelId);
    if (!model) return false;
    return model.capabilities.includes(capability);
  }

  getContextLimit(modelId: string): number {
    const model = ANTHROPIC_MODELS.find((m) => m.id === modelId);
    return model?.contextWindow ?? DEFAULT_CONTEXT_WINDOW;
  }

  buildRequestHeaders(): Record<string, string> {
    return {
      "x-api-key": this.apiKey,
      "anthropic-version": this.apiVersion,
      "content-type": "application/json",
    };
  }

  resolveModelAlias(modelId: string): string {
    return MODEL_ALIASES[modelId] ?? modelId;
  }
}
