/**
 * 第3层：业务逻辑层 - 权限决策缓存
 *
 * 缓存用户对工具/路径的授权决策，避免重复询问：
 * - 路径级缓存（精确匹配）
 * - 工具级策略（所有路径统一）
 * - 目录级策略（路径前缀匹配）
 * - TTL 过期
 * - 优先级：路径级 > 目录级 > 工具级
 */

export type PermissionDecision = 'allow' | 'deny';

interface CacheEntry {
  decision: PermissionDecision;
  timestamp: number;
}

export interface PermissionCacheOptions {
  /** 缓存 TTL（毫秒），默认无限 */
  ttlMs?: number;
}

export class PermissionCache {
  private ttlMs: number;
  /** 路径级：tool -> path -> entry */
  private pathCache = new Map<string, Map<string, CacheEntry>>();
  /** 工具级：tool -> entry */
  private toolPolicies = new Map<string, CacheEntry>();
  /** 目录级：tool -> dir -> entry */
  private dirPolicies = new Map<string, Map<string, CacheEntry>>();

  constructor(options: PermissionCacheOptions = {}) {
    this.ttlMs = options.ttlMs ?? Infinity;
  }

  /** 设置路径级权限 */
  set(tool: string, path: string | undefined, decision: PermissionDecision): void {
    const key = path ?? '__no_path__';
    if (!this.pathCache.has(tool)) {
      this.pathCache.set(tool, new Map());
    }
    this.pathCache.get(tool)!.set(key, { decision, timestamp: Date.now() });
  }

  /** 查询权限，优先级：路径级 > 目录级 > 工具级 */
  get(tool: string, path: string | undefined): PermissionDecision | undefined {
    const key = path ?? '__no_path__';

    // 1. 路径级精确匹配
    const pathMap = this.pathCache.get(tool);
    if (pathMap) {
      const entry = pathMap.get(key);
      if (entry && !this.isExpired(entry)) {
        return entry.decision;
      }
      if (entry && this.isExpired(entry)) {
        pathMap.delete(key);
      }
    }

    // 2. 目录级前缀匹配
    if (path) {
      const dirMap = this.dirPolicies.get(tool);
      if (dirMap) {
        // 找最长匹配的目录
        let bestDir = '';
        let bestEntry: CacheEntry | undefined;
        for (const [dir, entry] of dirMap) {
          if (path.startsWith(dir + '/') && dir.length > bestDir.length) {
            if (!this.isExpired(entry)) {
              bestDir = dir;
              bestEntry = entry;
            }
          }
        }
        if (bestEntry) return bestEntry.decision;
      }
    }

    // 3. 工具级
    const toolEntry = this.toolPolicies.get(tool);
    if (toolEntry && !this.isExpired(toolEntry)) {
      return toolEntry.decision;
    }

    return undefined;
  }

  /** 设置工具级策略 */
  setToolPolicy(tool: string, decision: PermissionDecision): void {
    this.toolPolicies.set(tool, { decision, timestamp: Date.now() });
  }

  /** 设置目录级策略 */
  setDirectoryPolicy(tool: string, dir: string, decision: PermissionDecision): void {
    if (!this.dirPolicies.has(tool)) {
      this.dirPolicies.set(tool, new Map());
    }
    this.dirPolicies.get(tool)!.set(dir, { decision, timestamp: Date.now() });
  }

  /** 清除指定工具的所有缓存 */
  clearTool(tool: string): void {
    this.pathCache.delete(tool);
    this.toolPolicies.delete(tool);
    this.dirPolicies.delete(tool);
  }

  /** 清除所有缓存 */
  clearAll(): void {
    this.pathCache.clear();
    this.toolPolicies.clear();
    this.dirPolicies.clear();
  }

  /** 统计 */
  stats(): { totalEntries: number; allowCount: number; denyCount: number } {
    let totalEntries = 0;
    let allowCount = 0;
    let denyCount = 0;

    for (const pathMap of this.pathCache.values()) {
      for (const entry of pathMap.values()) {
        if (!this.isExpired(entry)) {
          totalEntries++;
          if (entry.decision === 'allow') allowCount++;
          else denyCount++;
        }
      }
    }

    return { totalEntries, allowCount, denyCount };
  }

  /** 格式化摘要 */
  formatSummary(): string {
    const s = this.stats();
    const parts: string[] = [];
    parts.push(`权限缓存: ${s.totalEntries} 条`);
    if (s.allowCount > 0) parts.push(`允许 ${s.allowCount}`);
    if (s.denyCount > 0) parts.push(`拒绝 ${s.denyCount}`);

    const toolPolicies: string[] = [];
    for (const [tool, entry] of this.toolPolicies) {
      if (!this.isExpired(entry)) {
        toolPolicies.push(`${tool}: ${entry.decision}`);
      }
    }
    if (toolPolicies.length > 0) {
      parts.push(`工具策略: ${toolPolicies.join(', ')}`);
    }

    return parts.join(' | ');
  }

  private isExpired(entry: CacheEntry): boolean {
    if (this.ttlMs === Infinity) return false;
    return Date.now() - entry.timestamp >= this.ttlMs;
  }
}
