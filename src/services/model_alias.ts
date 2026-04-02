/**
 * 第3层：业务逻辑层 - 模型别名解析器
 *
 * 将友好的模型名称（sonnet, opus, haiku, s, o, h）解析为完整的模型 ID。
 * 支持：
 * - 内置别名 + 自定义别名
 * - 模型家族识别
 * - 弃用模型检测
 * - 显示名称
 */

/** 当前推荐的默认模型 ID */
const DEFAULT_SONNET = 'claude-sonnet-4-20250514';
const DEFAULT_OPUS = 'claude-opus-4-20250514';
const DEFAULT_HAIKU = 'claude-haiku-4-5-20251001';

/** 内置别名 → 模型 ID */
const BUILTIN_ALIASES: Record<string, string> = {
  // 单字母
  s: DEFAULT_SONNET,
  o: DEFAULT_OPUS,
  h: DEFAULT_HAIKU,
  // 全名
  sonnet: DEFAULT_SONNET,
  opus: DEFAULT_OPUS,
  haiku: DEFAULT_HAIKU,
  // 带版本号的简写
  'sonnet-4': DEFAULT_SONNET,
  'opus-4': DEFAULT_OPUS,
  'haiku-4.5': DEFAULT_HAIKU,
};

/** 已弃用的模型前缀 */
const DEPRECATED_PREFIXES = [
  'claude-3-opus',
  'claude-3-sonnet',
  'claude-3-haiku',
  'claude-3-5-haiku',
];

/** 便捷函数：解析模型别名。未知名称原样返回。 */
export function resolveModelAlias(input: string): string {
  const lower = input.toLowerCase().trim();
  return BUILTIN_ALIASES[lower] ?? input;
}

/** 识别模型所属家族 */
export function getModelFamily(modelId: string): 'sonnet' | 'opus' | 'haiku' | 'unknown' {
  const lower = modelId.toLowerCase();
  if (lower.includes('sonnet')) return 'sonnet';
  if (lower.includes('opus')) return 'opus';
  if (lower.includes('haiku')) return 'haiku';
  return 'unknown';
}

/** 检测是否为已弃用的模型 */
export function isDeprecatedModel(modelId: string): boolean {
  const lower = modelId.toLowerCase();
  return DEPRECATED_PREFIXES.some(prefix => lower.startsWith(prefix));
}

/** 获取模型的显示名称 */
export function getModelDisplayName(modelId: string): string {
  const family = getModelFamily(modelId);
  if (family === 'unknown') return modelId;

  const displayFamily = family.charAt(0).toUpperCase() + family.slice(1);

  // 提取版本号（如 claude-sonnet-4-20250514 → 4）
  const versionMatch = modelId.match(/(\d+(?:\.\d+)?)-\d{8}/);
  if (versionMatch) {
    return `Claude ${displayFamily} ${versionMatch[1]}`;
  }

  return `Claude ${displayFamily}`;
}

/** 可扩展的别名注册表 */
export class ModelAliasResolver {
  private aliases = new Map<string, string>();

  constructor() {
    // 加载内置别名
    for (const [alias, modelId] of Object.entries(BUILTIN_ALIASES)) {
      this.aliases.set(alias, modelId);
    }
  }

  /** 注册自定义别名 */
  register(alias: string, modelId: string): void {
    this.aliases.set(alias.toLowerCase(), modelId);
  }

  /** 解析别名。未知则原样返回。 */
  resolve(input: string): string {
    return this.aliases.get(input.toLowerCase().trim()) ?? input;
  }

  /** 列出所有别名 */
  listAliases(): Array<{ alias: string; modelId: string }> {
    return [...this.aliases.entries()]
      .map(([alias, modelId]) => ({ alias, modelId }))
      .sort((a, b) => a.alias.localeCompare(b.alias));
  }
}
