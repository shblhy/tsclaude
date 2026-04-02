/**
 * 第1层：基础设施层 - objectGroupBy Polyfill
 *
 * 对应 Claude Code 的 objectGroupBy.ts
 * TC39 Object.groupBy 提案的 polyfill
 *
 * https://tc39.es/ecma262/multipage/fundamental-objects.html#sec-object.groupby
 */

/**
 * 将可迭代对象按键分组
 * 返回 null-prototype 对象，键为分组键，值为该组元素数组
 */
export function objectGroupBy<T, K extends PropertyKey>(
  items: Iterable<T>,
  keySelector: (item: T, index: number) => K,
): Partial<Record<K, T[]>> {
  const result = Object.create(null) as Partial<Record<K, T[]>>;
  let index = 0;
  for (const item of items) {
    const key = keySelector(item, index++);
    if (result[key] === undefined) {
      result[key] = [];
    }
    result[key]!.push(item);
  }
  return result;
}
