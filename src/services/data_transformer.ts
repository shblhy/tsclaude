/**
 * DataTransformer
 *
 * 对应 Claude Code 数据格式转换能力的静态工具集。
 * 提供对象字段的选取、排除、重命名、展平、分组及命名风格转换等操作。
 */

export class DataTransformer {
  /** 选取对象中的指定字段 */
  static pick<T extends Record<string, unknown>, K extends keyof T>(
    obj: T,
    keys: K[],
  ): Pick<T, K> {
    const result = {} as Pick<T, K>;
    for (const key of keys) {
      if (key in obj) result[key] = obj[key];
    }
    return result;
  }

  /** 排除对象中的指定字段 */
  static omit<T extends Record<string, unknown>, K extends keyof T>(
    obj: T,
    keys: K[],
  ): Omit<T, K> {
    const result = { ...obj };
    for (const key of keys) delete result[key];
    return result as Omit<T, K>;
  }

  /** 重命名对象字段 */
  static rename<T extends Record<string, unknown>>(
    obj: T,
    mapping: Partial<Record<keyof T, string>>,
  ): Record<string, unknown> {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj)) {
      const newKey = (mapping as Record<string, string>)[key] ?? key;
      result[newKey] = value;
    }
    return result;
  }

  /** 展平嵌套对象（使用点号连接路径） */
  static flatten(
    obj: Record<string, unknown>,
    prefix = '',
  ): Record<string, unknown> {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj)) {
      const fullKey = prefix ? `${prefix}.${key}` : key;
      if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
        Object.assign(result, DataTransformer.flatten(value as Record<string, unknown>, fullKey));
      } else {
        result[fullKey] = value;
      }
    }
    return result;
  }

  /** 转换对象的所有值 */
  static mapValues<T, U>(
    obj: Record<string, T>,
    fn: (value: T, key: string) => U,
  ): Record<string, U> {
    const result: Record<string, U> = {};
    for (const [key, value] of Object.entries(obj)) {
      result[key] = fn(value, key);
    }
    return result;
  }

  /** 按 key 条件过滤对象字段 */
  static filterKeys<T extends Record<string, unknown>>(
    obj: T,
    predicate: (key: string) => boolean,
  ): Partial<T> {
    const result: Partial<T> = {};
    for (const [key, value] of Object.entries(obj)) {
      if (predicate(key)) (result as Record<string, unknown>)[key] = value;
    }
    return result;
  }

  /** 驼峰命名 -> 下划线命名 */
  static camelToSnake(obj: Record<string, unknown>): Record<string, unknown> {
    const toSnake = (s: string) => s.replace(/[A-Z]/g, c => `_${c.toLowerCase()}`);
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj)) {
      result[toSnake(key)] = value;
    }
    return result;
  }

  /** 下划线命名 -> 驼峰命名 */
  static snakeToCamel(obj: Record<string, unknown>): Record<string, unknown> {
    const toCamel = (s: string) => s.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj)) {
      result[toCamel(key)] = value;
    }
    return result;
  }

  /** 按对象字段的值分组 */
  static groupBy<T extends Record<string, unknown>>(
    items: T[],
    key: keyof T,
  ): Record<string, T[]> {
    const result: Record<string, T[]> = {};
    for (const item of items) {
      const groupKey = String(item[key]);
      if (!result[groupKey]) result[groupKey] = [];
      result[groupKey].push(item);
    }
    return result;
  }
}
