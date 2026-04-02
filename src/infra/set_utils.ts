/**
 * 第1层：基础设施层 - Set 工具集
 *
 * 对应 Claude Code 的 set.ts
 *
 * 核心职责：
 * - 高性能 Set 操作（热路径优化，手动循环替代函数式调用）
 * - difference: 差集（a 中有但 b 中没有）
 * - intersects: 是否有交集
 * - every: a 是否是 b 的子集
 * - union: 并集
 */

/**
 * 差集：返回 a 中有但 b 中没有的元素
 */
export function difference<A>(a: Set<A>, b: Set<A>): Set<A> {
  const result = new Set<A>();
  for (const item of a) {
    if (!b.has(item)) {
      result.add(item);
    }
  }
  return result;
}

/**
 * 是否有交集：a 和 b 是否至少有一个共同元素
 */
export function intersects<A>(a: Set<A>, b: Set<A>): boolean {
  if (a.size === 0 || b.size === 0) {
    return false;
  }
  for (const item of a) {
    if (b.has(item)) {
      return true;
    }
  }
  return false;
}

/**
 * 子集判断：a 的每个元素是否都在 b 中
 */
export function every<A>(a: ReadonlySet<A>, b: ReadonlySet<A>): boolean {
  for (const item of a) {
    if (!b.has(item)) {
      return false;
    }
  }
  return true;
}

/**
 * 并集：返回 a 和 b 所有元素的集合
 */
export function union<A>(a: Set<A>, b: Set<A>): Set<A> {
  const result = new Set<A>();
  for (const item of a) {
    result.add(item);
  }
  for (const item of b) {
    result.add(item);
  }
  return result;
}
