/**
 * 第1层：基础设施层 - 数组工具
 *
 * 对应 Claude Code 的 array.ts
 *
 * 核心职责：
 * - intersperse：在元素间插入分隔元素
 * - count：计数满足条件的元素
 * - uniq：去重（保持首次出现顺序）
 */

/**
 * 在数组元素之间插入分隔元素
 * separator 接收索引参数（从 1 开始），可生成动态分隔符
 */
export function intersperse<A>(as: A[], separator: (index: number) => A): A[] {
  return as.flatMap((a, i) => (i ? [separator(i), a] : [a]));
}

/**
 * 计数满足条件的元素数量
 * pred 返回 truthy 值即计数
 */
export function count<T>(arr: readonly T[], pred: (x: T) => unknown): number {
  let n = 0;
  for (const x of arr) n += +!!pred(x);
  return n;
}

/**
 * 去重，保持首次出现顺序
 * 接受任意 Iterable（数组、Set、generator 等）
 */
export function uniq<T>(xs: Iterable<T>): T[] {
  return [...new Set(xs)];
}
