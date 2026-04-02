/**
 * 第1层：基础设施层 - 数组辅助工具
 *
 * 扩展 array_utils.ts，添加常用数组操作：
 * - chunk: 分块
 * - partition: 分区（按条件分为两组）
 * - groupBy: 分组（按键分为多组）
 * - flatten: 扁平化
 * - unique: 去重（支持自定义键函数）
 * - compact: 移除 null/undefined
 */

/** 将数组分块 */
export function chunk<T>(arr: T[], size: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    result.push(arr.slice(i, i + size));
  }
  return result;
}

/** 按条件分区为两组 [满足条件, 不满足条件] */
export function partition<T>(arr: T[], predicate: (item: T) => boolean): [T[], T[]] {
  const pass: T[] = [];
  const fail: T[] = [];
  for (const item of arr) {
    (predicate(item) ? pass : fail).push(item);
  }
  return [pass, fail];
}

/** 按键分组 */
export function groupBy<T, K>(arr: T[], keyFn: (item: T) => K): Map<K, T[]> {
  const map = new Map<K, T[]>();
  for (const item of arr) {
    const key = keyFn(item);
    const group = map.get(key);
    if (group) {
      group.push(item);
    } else {
      map.set(key, [item]);
    }
  }
  return map;
}

/** 扁平化一层 */
export function flatten<T>(arr: T[][]): T[] {
  return arr.flat();
}

/** 去重（支持自定义键函数） */
export function unique<T>(arr: T[], keyFn?: (item: T) => any): T[] {
  if (!keyFn) {
    return [...new Set(arr)];
  }

  const seen = new Set();
  const result: T[] = [];
  for (const item of arr) {
    const key = keyFn(item);
    if (!seen.has(key)) {
      seen.add(key);
      result.push(item);
    }
  }
  return result;
}

/** 移除 null 和 undefined */
export function compact<T>(arr: (T | null | undefined)[]): T[] {
  return arr.filter((x): x is T => x !== null && x !== undefined);
}
