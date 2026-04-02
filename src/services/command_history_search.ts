/**
 * 第3层：服务层 - 命令历史搜索
 *
 * 提供命令历史的搜索功能：
 * - 子串搜索（大小写不敏感）
 * - 前缀搜索
 * - 最近优先排序
 * - 结果去重
 * - 结果数限制
 */

export class CommandHistorySearch {
  private entries: string[] = [];

  constructor(history: string[]) {
    this.entries = [...history];
  }

  /** 添加一条历史 */
  addEntry(entry: string): void {
    this.entries.push(entry);
  }

  /** 子串搜索（大小写不敏感），最近优先，去重 */
  search(query: string, limit?: number): string[] {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const seen = new Set<string>();
    const results: string[] = [];

    // 从后往前遍历（最近优先）
    for (let i = this.entries.length - 1; i >= 0; i--) {
      const entry = this.entries[i];
      if (seen.has(entry)) continue;

      if (entry.toLowerCase().includes(q)) {
        seen.add(entry);
        results.push(entry);
        if (limit !== undefined && results.length >= limit) break;
      }
    }

    return results;
  }

  /** 前缀搜索（大小写不敏感），最近优先，去重 */
  prefixSearch(prefix: string, limit?: number): string[] {
    const p = prefix.trim().toLowerCase();
    if (!p) return [];

    const seen = new Set<string>();
    const results: string[] = [];

    for (let i = this.entries.length - 1; i >= 0; i--) {
      const entry = this.entries[i];
      if (seen.has(entry)) continue;

      if (entry.toLowerCase().startsWith(p)) {
        seen.add(entry);
        results.push(entry);
        if (limit !== undefined && results.length >= limit) break;
      }
    }

    return results;
  }

  /** 获取最近 N 条历史 */
  getRecent(n: number): string[] {
    const start = Math.max(0, this.entries.length - n);
    return this.entries.slice(start).reverse();
  }
}
