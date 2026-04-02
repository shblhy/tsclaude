/**
 * 第1层：基础设施层 - 顺序执行包装器
 *
 * 对应 Claude Code 的 src/utils/sequential.ts
 *
 * 核心职责：
 * - 将异步函数包装为顺序执行，防止并发竞态
 * - 并发调用自动排队，按 FIFO 顺序逐个执行
 * - 正确传播返回值和错误到各调用方
 * - 保持 this 上下文
 */

type QueueItem<T extends unknown[], R> = {
  args: T;
  resolve: (value: R) => void;
  reject: (reason?: unknown) => void;
  context: unknown;
};

/**
 * 将异步函数包装为顺序执行，防止并发竞态
 *
 * 并发调用会被排队，按调用顺序逐个执行。
 * 每个调用者获得自己的 Promise，正确对应各自的返回值/错误。
 *
 * @param fn - 需要顺序执行的异步函数
 * @returns 包装后的函数，行为与原函数相同但保证串行执行
 */
export function sequential<T extends unknown[], R>(
  fn: (...args: T) => Promise<R>,
): (...args: T) => Promise<R> {
  const queue: QueueItem<T, R>[] = [];
  let processing = false;

  async function processQueue(): Promise<void> {
    if (processing) return;
    if (queue.length === 0) return;

    processing = true;

    while (queue.length > 0) {
      const { args, resolve, reject, context } = queue.shift()!;

      try {
        const result = await fn.apply(context, args);
        resolve(result);
      } catch (error) {
        reject(error);
      }
    }

    processing = false;

    // 处理期间可能有新项入队
    if (queue.length > 0) {
      void processQueue();
    }
  }

  return function (this: unknown, ...args: T): Promise<R> {
    return new Promise((resolve, reject) => {
      queue.push({ args, resolve, reject, context: this });
      void processQueue();
    });
  };
}
