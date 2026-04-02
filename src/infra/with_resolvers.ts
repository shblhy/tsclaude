/**
 * 第1层：基础设施层 - Promise.withResolvers 垫片
 *
 * 对应 Claude Code 的 withResolvers.ts
 *
 * ES2024 Promise.withResolvers() 的 polyfill
 * Node 22+ 原生支持，但项目要求兼容 Node 18+
 */

export function withResolvers<T>(): PromiseWithResolvers<T> {
  let resolve!: (value: T | PromiseLike<T>) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}
