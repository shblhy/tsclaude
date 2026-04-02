/**
 * 第1层：基础设施层 - 断言工具
 *
 * 运行时断言和类型检查：
 * - assert: 条件断言
 * - invariant: 不变量断言
 * - assertNever: 穷尽性检查
 * - assertDefined: 非空断言
 * - assertType: 类型断言
 */

/** 条件断言，失败时抛出错误 */
export function assert(condition: boolean, message: string): asserts condition {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

/** 不变量断言，用于检查程序不变量 */
export function invariant(condition: boolean, message: string): asserts condition {
  if (!condition) {
    throw new Error(`Invariant violation: ${message}`);
  }
}

/** 穷尽性检查，用于 switch/if-else 确保所有分支被覆盖 */
export function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${value}`);
}

/** 非空断言，确保值已定义 */
export function assertDefined<T>(value: T | undefined | null, message: string): T {
  if (value === undefined || value === null) {
    throw new Error(`Value is not defined: ${message}`);
  }
  return value;
}

/** 类型断言，用于类型收窄 */
export function assertType<T>(value: T): T {
  return value;
}
