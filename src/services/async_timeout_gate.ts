/**
 * AsyncTimeoutGate - 异步超时门控
 *
 * 为任意异步函数添加超时限制，超时后抛出错误。
 */

export class AsyncTimeoutGate {
  constructor(readonly timeoutMs: number) {}

  /** 执行函数，超时则拒绝 */
  async run<T>(fn: () => Promise<T>): Promise<T> {
    return AsyncTimeoutGate.withTimeout(fn, this.timeoutMs);
  }

  /** 静态方法：为函数附加超时限制 */
  static withTimeout<T>(fn: () => Promise<T>, timeoutMs: number): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error(`Operation timed out after ${timeoutMs}ms`));
      }, timeoutMs);

      fn().then(
        (value) => { clearTimeout(timer); resolve(value); },
        (error) => { clearTimeout(timer); reject(error); }
      );
    });
  }
}
