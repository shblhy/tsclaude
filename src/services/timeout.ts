/**
 * 第3层：业务逻辑层 - 超时管理器
 *
 * 核心职责：
 * - 超时控制
 * - 操作取消
 * - 错误处理
 */

export class TimeoutError extends Error {
  constructor(message: string = 'Operation timed out') {
    super(message);
    this.name = 'TimeoutError';
  }
}

export async function withTimeout<T>(
  fn: (signal: AbortSignal) => Promise<T>,
  ms: number,
  message?: string
): Promise<T> {
  return new Promise<T>(async (resolve, reject) => {
    const controller = new AbortController();

    const timeoutId = setTimeout(() => {
      controller.abort();
      reject(new TimeoutError(message || `Operation timed out after ${ms}ms`));
    }, ms);

    try {
      const result = await fn(controller.signal);
      clearTimeout(timeoutId);
      resolve(result);
    } catch (error) {
      clearTimeout(timeoutId);
      reject(error);
    }
  });
}

export function createTimeoutSignal(ms: number): AbortSignal {
  const controller = new AbortController();
  setTimeout(() => controller.abort(), ms);
  return controller.signal;
}
