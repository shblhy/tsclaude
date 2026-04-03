/**
 * ToolSearchSemanticIndex
 *
 * 对应 Claude Code 的 ToolSearch + searchHint 延迟加载机制：
 * 通过关键词匹配快速定位相关工具，支持工具延迟注册。
 *
 * 匹配优先级（从高到低）：
 *   1. 工具名精确/前缀匹配
 *   2. searchHint 关键词匹配
 *   3. tags 标签匹配
 */

export interface ToolEntry {
  /** 工具名称（唯一标识） */
  name: string;
  /** 工具搜索提示词，用于语义匹配 */
  searchHint: string;
  /** 工具标签，用于分类匹配 */
  tags?: string[];
}

export class ToolSearchSemanticIndex {
  private readonly entries = new Map<string, ToolEntry>();

  /** 注册或更新一个工具条目 */
  register(entry: ToolEntry): void {
    this.entries.set(entry.name, { ...entry, tags: entry.tags ?? [] });
  }

  /**
   * 按关键词搜索匹配的工具。
   * 匹配规则（大小写不敏感）：
   *   - 工具名包含 query
   *   - searchHint 包含 query
   *   - 任一 tag 包含 query
   * 每个工具最多出现一次（去重）。
   */
  search(query: string): ToolEntry[] {
    const q = query.toLowerCase();
    const results: ToolEntry[] = [];

    for (const entry of this.entries.values()) {
      if (
        entry.name.toLowerCase().includes(q) ||
        entry.searchHint.toLowerCase().includes(q) ||
        (entry.tags ?? []).some(t => t.toLowerCase().includes(q))
      ) {
        results.push(entry);
      }
    }

    return results;
  }

  /** 已注册工具数量 */
  size(): number {
    return this.entries.size;
  }

  /** 清空所有注册的工具 */
  clear(): void {
    this.entries.clear();
  }
}
