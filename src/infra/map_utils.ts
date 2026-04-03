/**
 * 第1层：基础设施层 - Map 工具集
 *
 * 核心职责：
 * - Map 操作工具函数
 * - 转换、过滤、合并
 */

export function mapValues<K, V, U>(
  map: Map<K, V>,
  fn: (value: V, key: K) => U
): Map<K, U> {
  const result = new Map<K, U>();
  for (const [key, value] of map) {
    result.set(key, fn(value, key));
  }
  return result;
}

export function filterKeys<K, V>(
  map: Map<K, V>,
  predicate: (key: K) => boolean
): Map<K, V> {
  const result = new Map<K, V>();
  for (const [key, value] of map) {
    if (predicate(key)) {
      result.set(key, value);
    }
  }
  return result;
}

export function mergeMap<K, V>(
  map1: Map<K, V>,
  map2: Map<K, V>
): Map<K, V> {
  const result = new Map<K, V>(map1);
  for (const [key, value] of map2) {
    result.set(key, value);
  }
  return result;
}

export function invertMap<K, V>(map: Map<K, V>): Map<V, K> {
  const result = new Map<V, K>();
  for (const [key, value] of map) {
    result.set(value, key);
  }
  return result;
}
