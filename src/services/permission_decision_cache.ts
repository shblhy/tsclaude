/**
 * PermissionDecisionCache - 权限决策缓存
 *
 * 对应 Claude Code 的 permission_cache.ts：
 * - 缓存用户对工具调用的权限决策
 * - 支持精确匹配和前缀匹配
 * - 支持"一次性"（once）决策
 */

export enum DecisionType {
  Allow = 'allow',
  Deny = 'deny',
}

interface CachedDecision {
  decision: DecisionType;
  once: boolean;
  /** 是否为前缀规则 */
  isPrefix: boolean;
  /** key: toolName + ':' + args */
  key: string;
}

export class PermissionDecisionCache {
  /** 精确匹配缓存：key = `tool:args` */
  private exact: Map<string, CachedDecision> = new Map();
  /** 前缀匹配缓存：Map<toolName, Array<{prefix, decision}>> */
  private prefixes: Map<string, Array<{ prefix: string; decision: DecisionType }>> = new Map();

  private makeKey(toolName: string, args: string): string {
    return `${toolName}:${args}`;
  }

  /** 存储精确匹配决策 */
  store(
    toolName: string,
    args: string,
    decision: DecisionType,
    opts: { once?: boolean } = {},
  ): void {
    const key = this.makeKey(toolName, args);
    this.exact.set(key, { decision, once: opts.once ?? false, isPrefix: false, key });
  }

  /** 存储前缀匹配决策 */
  storePrefix(toolName: string, prefix: string, decision: DecisionType): void {
    const existing = this.prefixes.get(toolName) ?? [];
    existing.push({ prefix, decision });
    this.prefixes.set(toolName, existing);
  }

  /**
   * 查找权限决策：
   * 1. 先尝试精确匹配
   * 2. 再尝试前缀匹配
   * 返回 null 表示无缓存
   */
  lookup(toolName: string, args: string): DecisionType | null {
    const key = this.makeKey(toolName, args);

    // 精确匹配优先
    const exactEntry = this.exact.get(key);
    if (exactEntry) {
      if (exactEntry.once) this.exact.delete(key);
      return exactEntry.decision;
    }

    // 前缀匹配
    const prefixRules = this.prefixes.get(toolName);
    if (prefixRules) {
      for (const rule of prefixRules) {
        if (args.startsWith(rule.prefix)) {
          return rule.decision;
        }
      }
    }

    return null;
  }

  /** 清空所有缓存 */
  clear(): void {
    this.exact.clear();
    this.prefixes.clear();
  }

  /** 清空指定工具的所有缓存 */
  clearTool(toolName: string): void {
    for (const key of [...this.exact.keys()]) {
      if (key.startsWith(`${toolName}:`)) this.exact.delete(key);
    }
    this.prefixes.delete(toolName);
  }

  /** 返回缓存条目总数 */
  get size(): number {
    let prefixCount = 0;
    for (const rules of this.prefixes.values()) {
      prefixCount += rules.length;
    }
    return this.exact.size + prefixCount;
  }
}
