/**
 * 工具 searchHint 语义搜索注册表
 *
 * 对应 Claude Code 的 Tool.ts searchHint 字段 + ToolSearchTool 机制
 *
 * 功能：
 * 1. 工具注册时附带 searchHint（语义搜索提示）
 * 2. 支持 isDeferred（按需延迟加载）标记
 * 3. 语义搜索：根据查询词与 searchHint/description 的关键词重叠度评分
 * 4. getActiveTools()：获取非 deferred 工具（立即加载）
 * 5. search()：所有工具（包含 deferred）按相关度排序
 *
 * 设计原则：零依赖、纯本地计算、O(n) 搜索复杂度
 */

/** 工具注册条目 */
export interface ToolSearchEntry {
  /** 工具名称（唯一标识） */
  name: string;
  /**
   * 语义搜索提示（3-10词的简短描述）
   * 专为搜索优化，与 description 分开维护
   * 示例："read and view file contents from disk"
   */
  searchHint: string;
  /** 完整工具描述（用于显示） */
  description: string;
  /**
   * 是否延迟加载（deferred）
   * true: 不在初始工具集中，需要通过搜索发现
   * false: 立即加载（默认）
   */
  isDeferred: boolean;
}

/** 搜索选项 */
export interface SearchOptions {
  /** 最多返回多少个结果（默认 10） */
  topK?: number;
  /** 是否包含 deferred 工具（默认 true） */
  includeDeferred?: boolean;
  /** 最低分数阈值（0-1，默认 0） */
  minScore?: number;
}

/** 搜索结果（含评分） */
export interface SearchResult extends ToolSearchEntry {
  /** 匹配分数（0-1） */
  score: number;
}

/** 停用词（搜索时忽略） */
const STOP_WORDS = new Set([
  'a', 'an', 'the', 'in', 'on', 'at', 'to', 'for', 'of', 'and', 'or',
  'is', 'are', 'with', 'from', 'by', 'it', 'i', 'me', 'this', 'that',
  'use', 'using', 'used', 'help', 'me', 'please', 'can', 'you',
]);

/**
 * 将文本分词（小写，去停用词）
 */
function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length >= 2 && !STOP_WORDS.has(w));
}

/**
 * 计算两个 token 集合的 Jaccard 相似度
 */
function jaccardSimilarity(a: string[], b: string[]): number {
  if (a.length === 0 && b.length === 0) return 0;
  const setA = new Set(a);
  const setB = new Set(b);
  let intersection = 0;
  for (const token of setA) {
    if (setB.has(token)) intersection++;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

/**
 * 计算查询与工具条目的匹配分数
 *
 * 评分策略：
 * - searchHint 权重 0.7（专为搜索优化的短描述）
 * - description 权重 0.3（长描述）
 * - 精确子串匹配额外加 0.2 bonus
 */
export function scoreToolMatch(query: string, entry: ToolSearchEntry): number {
  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) return 0;

  const hintTokens = tokenize(entry.searchHint);
  const descTokens = tokenize(entry.description);
  const nameTokens = tokenize(entry.name);

  const hintScore = jaccardSimilarity(queryTokens, hintTokens);
  const descScore = jaccardSimilarity(queryTokens, descTokens);
  const nameScore = jaccardSimilarity(queryTokens, nameTokens);

  let score = hintScore * 0.65 + descScore * 0.2 + nameScore * 0.15;

  // 子串匹配 bonus：查询词直接出现在 searchHint 中
  const queryLower = query.toLowerCase();
  const hintLower = entry.searchHint.toLowerCase();
  if (hintLower.includes(queryLower) || queryLower.includes(hintLower.split(' ')[0]!)) {
    score = Math.min(1, score + 0.15);
  }

  // 部分词匹配 bonus：每个查询词出现在 hint 中
  const hintFull = hintLower + ' ' + entry.description.toLowerCase();
  for (const token of queryTokens) {
    if (hintFull.includes(token)) {
      score = Math.min(1, score + 0.05);
    }
  }

  return Math.round(score * 1000) / 1000;
}

/**
 * 工具 searchHint 语义搜索注册表
 *
 * 用法：
 * ```ts
 * const registry = new ToolSearchRegistry();
 * registry.register({ name: 'Bash', searchHint: 'execute shell commands', ... });
 * const results = registry.search('run shell script');
 * ```
 */
export class ToolSearchRegistry {
  private tools = new Map<string, ToolSearchEntry>();

  /**
   * 注册一个工具
   */
  register(entry: ToolSearchEntry): void {
    this.tools.set(entry.name, entry);
  }

  /**
   * 注销一个工具
   */
  unregister(name: string): void {
    this.tools.delete(name);
  }

  /**
   * 语义搜索工具（所有工具，含 deferred）
   *
   * @param query 自然语言查询
   * @param options 搜索选项
   * @returns 按相关度排序的工具列表
   */
  search(query: string, options: SearchOptions = {}): SearchResult[] {
    const { topK = 10, includeDeferred = true, minScore = 0 } = options;

    if (!query.trim()) return [];

    const results: SearchResult[] = [];

    for (const entry of this.tools.values()) {
      if (!includeDeferred && entry.isDeferred) continue;
      const score = scoreToolMatch(query, entry);
      if (score > minScore) {
        results.push({ ...entry, score });
      }
    }

    // 按分数降序排序
    results.sort((a, b) => b.score - a.score);

    return results.slice(0, topK);
  }

  /**
   * 获取所有非 deferred 工具（初始加载集合）
   */
  getActiveTools(): ToolSearchEntry[] {
    return Array.from(this.tools.values()).filter(t => !t.isDeferred);
  }

  /**
   * 获取所有工具（含 deferred）
   */
  getAllTools(): ToolSearchEntry[] {
    return Array.from(this.tools.values());
  }

  /**
   * 获取所有 deferred 工具
   */
  getDeferredTools(): ToolSearchEntry[] {
    return Array.from(this.tools.values()).filter(t => t.isDeferred);
  }

  /**
   * 当前注册的工具数量
   */
  get size(): number {
    return this.tools.size;
  }
}

/** 全局工具搜索注册表单例 */
export const globalToolSearchRegistry = new ToolSearchRegistry();

/** 内置工具的 searchHint 预设 */
export const BUILTIN_SEARCH_HINTS: Omit<ToolSearchEntry, 'description'>[] = [
  { name: 'Bash',    searchHint: 'execute shell commands scripts terminal',    isDeferred: false },
  { name: 'Read',    searchHint: 'read view file contents from disk',          isDeferred: false },
  { name: 'Edit',    searchHint: 'edit modify replace text in existing files', isDeferred: false },
  { name: 'Write',   searchHint: 'create write new files to disk',             isDeferred: false },
  { name: 'Grep',    searchHint: 'search file content regex pattern matching', isDeferred: false },
  { name: 'Glob',    searchHint: 'find files by name glob pattern',            isDeferred: false },
  { name: 'WebFetch',   searchHint: 'fetch extract content from URL webpage',  isDeferred: true  },
  { name: 'WebSearch',  searchHint: 'search the web for current information',  isDeferred: true  },
];
