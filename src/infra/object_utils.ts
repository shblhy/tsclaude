/**
 * 第1层：基础设施层 - 对象工具集
 *
 * 通用对象操作工具：
 * - deepClone: 深拷贝（支持 Date、Array、Object）
 * - deepMerge: 深度合并（递归合并嵌套对象）
 * - deepEqual: 深度相等比较
 * - pick: 选择指定键
 * - omit: 排除指定键
 *
 * 参考 claude-code 的 slowOperations.ts（使用 structuredClone）
 */

/** 深拷贝对象 */
export function deepClone<T>(value: T): T {
  // 原始值直接返回
  if (value === null || typeof value !== 'object') {
    return value;
  }

  // Date 特殊处理
  if (value instanceof Date) {
    return new Date(value.getTime()) as T;
  }

  // Array 递归拷贝
  if (Array.isArray(value)) {
    return value.map(item => deepClone(item)) as T;
  }

  // Object 递归拷贝
  const cloned: any = {};
  for (const key in value) {
    if (Object.prototype.hasOwnProperty.call(value, key)) {
      cloned[key] = deepClone((value as any)[key]);
    }
  }
  return cloned;
}

/** 深度合并对象（source 覆盖 target） */
export function deepMerge<T extends Record<string, any>>(
  target: T,
  source: Partial<T>,
): T {
  const result = { ...target };

  for (const key in source) {
    if (!Object.prototype.hasOwnProperty.call(source, key)) continue;

    const sourceValue = source[key];
    const targetValue = result[key];

    // 如果都是普通对象，递归合并
    if (
      sourceValue !== null &&
      typeof sourceValue === 'object' &&
      !Array.isArray(sourceValue) &&
      !(sourceValue instanceof Date) &&
      targetValue !== null &&
      typeof targetValue === 'object' &&
      !Array.isArray(targetValue) &&
      !(targetValue instanceof Date)
    ) {
      result[key] = deepMerge(targetValue, sourceValue);
    } else {
      // 否则直接覆盖
      result[key] = sourceValue as any;
    }
  }

  return result;
}

/** 深度相等比较 */
export function deepEqual(a: any, b: any): boolean {
  // 严格相等
  if (a === b) return true;

  // null/undefined 处理
  if (a === null || b === null || a === undefined || b === undefined) {
    return a === b;
  }

  // 类型不同
  if (typeof a !== typeof b) return false;

  // Date 比较
  if (a instanceof Date && b instanceof Date) {
    return a.getTime() === b.getTime();
  }

  // 非对象类型
  if (typeof a !== 'object') return false;

  // Array 比较
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!deepEqual(a[i], b[i])) return false;
    }
    return true;
  }

  // Array vs Object
  if (Array.isArray(a) !== Array.isArray(b)) return false;

  // Object 比较
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;

  for (const key of keysA) {
    if (!Object.prototype.hasOwnProperty.call(b, key)) return false;
    if (!deepEqual(a[key], b[key])) return false;
  }

  return true;
}

/** 选择指定键 */
export function pick<T extends Record<string, any>, K extends keyof T>(
  obj: T,
  keys: K[],
): Pick<T, K> {
  const result: any = {};
  for (const key of keys) {
    if (key in obj) {
      result[key] = obj[key];
    }
  }
  return result;
}

/** 排除指定键 */
export function omit<T extends Record<string, any>, K extends keyof T>(
  obj: T,
  keys: K[],
): Omit<T, K> {
  const result: any = { ...obj };
  for (const key of keys) {
    delete result[key];
  }
  return result;
}
