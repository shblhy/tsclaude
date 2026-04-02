/**
 * 第1层：基础设施层 - Deferred
 *
 * 核心职责：
 * - 可外部控制的 Promise
 * - 暴露 resolve/reject 方法
 */

export class Deferred<T> {
  promise: Promise<T>;
  resolve!: (value: T) => void;
  reject!: (reason?: any) => void;

  constructor() {
    this.promise = new Promise<T>((resolve, reject) => {
      this.resolve = resolve;
      this.reject = reject;
    });
  }
}
