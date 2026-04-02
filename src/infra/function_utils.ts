/**
 * 第1层：基础设施层 - 函数工具集
 *
 * 函数式编程常用工具：
 * - once: 只执行一次（缓存结果）
 * - noop: 空函数
 * - identity: 返回参数本身
 * - constant: 返回常量函数
 * - compose: 函数组合（从右到左）
 * - pipe: 管道（从左到右）
 */

/** 只执行一次，后续调用返回缓存结果 */
export function once<T extends (...args: any[]) => any>(fn: T): T {
  let called = false;
  let result: ReturnType<T>;
  return ((...args: any[]) => {
    if (!called) {
      called = true;
      result = fn(...args);
    }
    return result;
  }) as T;
}

/** 空函数 */
export function noop(): void {}

/** 返回参数本身 */
export function identity<T>(x: T): T {
  return x;
}

/** 返回常量函数 */
export function constant<T>(value: T): () => T {
  return () => value;
}

/** 函数组合（从右到左执行） */
export function compose<T>(...fns: Array<(arg: T) => T>): (arg: T) => T {
  return (arg: T) => fns.reduceRight((acc, fn) => fn(acc), arg);
}

/** 管道（从左到右执行） */
export function pipe<T>(...fns: Array<(arg: T) => T>): (arg: T) => T {
  return (arg: T) => fns.reduce((acc, fn) => fn(acc), arg);
}
