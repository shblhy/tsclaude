/**
 * 模糊历史搜索
 *
 * 支持模糊匹配、频率统计、智能排序的命令历史搜索。
 * 功能：
 * - 模糊匹配（字符顺序匹配，如 "nrb" 匹配 "npm run build"）
 * - 精确匹配 > 前缀匹配 > 模糊匹配（分数排序）
 * - 频率统计（重复命令计数）
 * - 最近使用时间（相同分数时最近优先）
 * - getTopCommands() 返回最常用命令
 * - getStats() 统计信息
 */

/** 历史条目 */
export interface HistoryEntry {
  /** 命令字符串 */
  command: string;
  /** 执行次数 */
  count: number;
  /** 最后执行时间戳 */
  lastUsedAt: number;
}

/** 搜索结果 */
export interface SearchResult extends HistoryEntry {
  /** 匹配分数（0-100，越高越好） */
  score: number;
}

/** 统计信息 */
export interface HistoryStats {
  /** 不同命令总数 */
  totalEntries: number;
  /** 总执行次数 */
  totalExecutions: number;
}

/**
 * 计算模糊匹配分数（字符顺序匹配）
 * 返回 0-100，精确匹配 100，前缀匹配 80+，模糊匹配 1-79
 */
function fuzzyScore(query: string, target: string): number {
  const q = query.toLowerCase();
  const t = target.toLowerCase();

  // 精确匹配
  if (q === t) return 100;

  // 前缀匹配
  if (t.startsWith(q)) return 80 + (q.length / t.length) * 20;

  // 模糊匹配（字符顺序）
  let qIdx = 0;
  let tIdx = 0;
  let matchCount = 0;

  while (qIdx < q.length && tIdx < t.length) {
    if (q[qIdx] === t[tIdx]) {
      matchCount++;
      qIdx++;
    }
    tIdx++;
  }

  if (matchCount < q.length) return 0; // 未完全匹配

  // 匹配度：匹配字符数 / 目标长度
  const ratio = matchCount / t.length;
  return Math.floor(ratio * 70); // 最高 70 分（低于前缀匹配）
}

/**
 * 模糊历史搜索
 */
export class FuzzyHistorySearch {
  private entries = new Map<string, HistoryEntry>();

  /**
   * 添加命令（重复添加增加计数）
   */
  add(command: string): void {
    const existing = this.entries.get(command);
    if (existing) {
      existing.count++;
      existing.lastUsedAt = Date.now();
    } else {
      this.entries.set(command, {
        command,
        count: 1,
        lastUsedAt: Date.now(),
      });
    }
  }

  /**
   * 搜索命令（空查询返回最近命令）
   */
  search(query: string, limit: number = 20): SearchResult[] {
    const q = query.trim();

    // 空查询：返回最近使用的命令
    if (!q) {
      return [...this.entries.values()]
        .sort((a, b) => b.lastUsedAt - a.lastUsedAt)
        .slice(0, limit)
        .map(e => ({ ...e, score: 0 }));
    }

    // 计算匹配分数
    const results: SearchResult[] = [];
    for (const entry of this.entries.values()) {
      const score = fuzzyScore(q, entry.command);
      if (score > 0) {
        results.push({ ...entry, score });
      }
    }

    // 排序：分数 > 频率 > 最近使用
    results.sort((a, b) => {
      if (a.score !== b.score) return b.score - a.score;
      if (a.count !== b.count) return b.count - a.count;
      return b.lastUsedAt - a.lastUsedAt;
    });

    return results.slice(0, limit);
  }

  /**
   * 获取最常用命令
   */
  getTopCommands(n: number = 10): HistoryEntry[] {
    return [...this.entries.values()]
      .sort((a, b) => {
        if (a.count !== b.count) return b.count - a.count;
        return b.lastUsedAt - a.lastUsedAt;
      })
      .slice(0, n);
  }

  /**
   * 获取统计信息
   */
  getStats(): HistoryStats {
    const totalEntries = this.entries.size;
    const totalExecutions = [...this.entries.values()].reduce((sum, e) => sum + e.count, 0);
    return { totalEntries, totalExecutions };
  }

  /**
   * 清空历史
   */
  clear(): void {
    this.entries.clear();
  }
}
