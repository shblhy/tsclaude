/**
 * 第3层：服务层 - 模型注册表（Model Registry）
 *
 * 对应 Claude Code 的模型管理机制
 *
 * 核心职责：
 * - 维护支持的模型列表及其元信息
 * - 模型名称解析（精确、别名、大小写不敏感、模糊匹配）
 * - 上下文窗口和输出限制查询
 * - 支持动态注册自定义模型
 */

export interface ModelInfo {
  /** 模型唯一标识 */
  id: string;
  /** 显示名称 */
  name: string;
  /** 上下文窗口大小（tokens） */
  contextWindow: number;
  /** 最大输出 tokens */
  maxOutputTokens: number;
  /** 别名列表 */
  aliases?: string[];
}

const DEFAULT_CONTEXT_WINDOW = 200000;

const BUILTIN_MODELS: ModelInfo[] = [
  {
    id: 'claude-sonnet-4-6',
    name: 'Claude Sonnet 4.6',
    contextWindow: 200000,
    maxOutputTokens: 16384,
    aliases: ['sonnet'],
  },
  {
    id: 'claude-opus-4-6',
    name: 'Claude Opus 4.6',
    contextWindow: 200000,
    maxOutputTokens: 32768,
    aliases: ['opus'],
  },
  {
    id: 'claude-haiku-4-5',
    name: 'Claude Haiku 4.5',
    contextWindow: 200000,
    maxOutputTokens: 8192,
    aliases: ['haiku'],
  },
  {
    id: 'claude-3-5-sonnet-20241022',
    name: 'Claude 3.5 Sonnet',
    contextWindow: 200000,
    maxOutputTokens: 8192,
    aliases: ['claude-3.5-sonnet'],
  },
  {
    id: 'claude-3-5-haiku-20241022',
    name: 'Claude 3.5 Haiku',
    contextWindow: 200000,
    maxOutputTokens: 8192,
    aliases: ['claude-3.5-haiku'],
  },
];

export class ModelRegistry {
  private models: ModelInfo[] = [];
  private aliasMap = new Map<string, string>();

  constructor() {
    for (const m of BUILTIN_MODELS) {
      this.addModelInternal(m);
    }
  }

  private addModelInternal(model: ModelInfo): void {
    this.models.push({ ...model });
    this.aliasMap.set(model.id.toLowerCase(), model.id);
    if (model.aliases) {
      for (const alias of model.aliases) {
        this.aliasMap.set(alias.toLowerCase(), model.id);
      }
    }
  }

  /** 注册自定义模型 */
  addModel(model: ModelInfo): void {
    this.addModelInternal(model);
    // 同步到全局
    globalModels.push({ ...model });
    globalAliasMap.set(model.id.toLowerCase(), model.id);
    if (model.aliases) {
      for (const alias of model.aliases) {
        globalAliasMap.set(alias.toLowerCase(), model.id);
      }
    }
  }

  /** 解析模型名称 */
  resolve(name: string): string {
    return resolveFromMaps(name, this.aliasMap, this.models);
  }

  /** 获取模型信息 */
  getModel(name: string): ModelInfo | undefined {
    const resolved = this.resolve(name);
    return this.models.find(m => m.id === resolved);
  }

  /** 获取上下文窗口 */
  getContextWindow(name: string): number {
    const model = this.getModel(name);
    return model?.contextWindow ?? DEFAULT_CONTEXT_WINDOW;
  }

  /** 列出所有模型 */
  list(): ModelInfo[] {
    return [...this.models];
  }
}

// ── 全局状态（供独立函数使用）──

const globalModels: ModelInfo[] = BUILTIN_MODELS.map(m => ({ ...m }));
const globalAliasMap = new Map<string, string>();

for (const m of BUILTIN_MODELS) {
  globalAliasMap.set(m.id.toLowerCase(), m.id);
  if (m.aliases) {
    for (const alias of m.aliases) {
      globalAliasMap.set(alias.toLowerCase(), m.id);
    }
  }
}

// ── 内部工具函数 ──

function resolveFromMaps(
  name: string,
  aliasMap: Map<string, string>,
  models: ModelInfo[],
): string {
  const lower = name.toLowerCase();

  // 精确匹配或别名
  const exact = aliasMap.get(lower);
  if (exact) return exact;

  // 模糊匹配：输入是某个模型 id 的前缀
  for (const m of models) {
    if (m.id.toLowerCase().startsWith(lower)) return m.id;
  }

  // 未知模型，返回原名
  return name;
}

// ── 导出的独立函数 ──

export function resolveModelName(name: string): string {
  return resolveFromMaps(name, globalAliasMap, globalModels);
}

export function getContextWindow(name: string): number {
  const resolved = resolveModelName(name);
  const model = globalModels.find(m => m.id === resolved);
  return model?.contextWindow ?? DEFAULT_CONTEXT_WINDOW;
}

export function isValidModel(name: string): boolean {
  const lower = name.toLowerCase();
  return globalAliasMap.has(lower);
}

export function listModels(): ModelInfo[] {
  return [...globalModels];
}
