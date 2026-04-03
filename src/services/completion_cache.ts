/**
 * 第3层：业务逻辑层 - 会话级补全结果缓存
 *
 * 对应 Claude Code 的 completionCache.ts
 * 缓存 Tab 补全的计算结果，避免每次按 Tab 重新扫描文件/命令
 */

interface CacheEntry {
  items: string[];
  expiresAt: number;
}

export interface CompletionCacheOptions {
  /** 缓存 TTL（毫秒），默认 30 秒 */
  ttlMs?: number;
}

export class CompletionCache {
  private readonly _ttlMs: number;
  private readonly _entries: Map<string, CacheEntry> = new Map();

  constructor(options: CompletionCacheOptions = {}) {
    this._ttlMs = options.ttlMs ?? 30_000;
  }

  /**
   * 获取 prefix 对应的缓存候选项
   * 若未缓存或已过期，返回 null
   */
  get(prefix: string): string[] | null {
    const entry = this._entries.get(prefix);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this._entries.delete(prefix);
      return null;
    }
    return entry.items;
  }

  /** 设置 prefix 的缓存候选项 */
  set(prefix: string, items: string[]): void {
    this._entries.set(prefix, {
      items,
      expiresAt: Date.now() + this._ttlMs,
    });
  }

  /**
   * 若缓存命中则返回缓存结果，否则调用 compute 并缓存结果
   */
  getOrCompute(prefix: string, compute: () => string[]): string[] {
    const cached = this.get(prefix);
    if (cached !== null) return cached;
    const result = compute();
    this.set(prefix, result);
    return result;
  }

  /** 清除指定 prefix 的缓存 */
  invalidate(prefix: string): void {
    this._entries.delete(prefix);
  }

  /**
   * 清除所有以 prefixPattern 开头的 key
   * 用于文件系统变化时批量失效
   */
  invalidatePrefix(prefixPattern: string): void {
    for (const key of this._entries.keys()) {
      if (key.startsWith(prefixPattern)) {
        this._entries.delete(key);
      }
    }
  }

  /** 清空所有缓存 */
  clear(): void {
    this._entries.clear();
  }

  /** 返回当前缓存条目数（含过期未清理的） */
  size(): number {
    return this._entries.size;
  }
}
