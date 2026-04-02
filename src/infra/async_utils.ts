/**
 * 第1层：基础设施层 - 异步工具函数
 *
 * 对应 Claude Code 的 sleep.ts
 *
 * 核心职责：
 * - 支持 AbortSignal 的 sleep（可中止等待）
 * - withTimeout 超时竞赛（给 Promise 加超时限制）
 */

/**
 * 支持 AbortSignal 的异步等待
 *
 * 默认情况下，abort 会静默解析（resolve），调用方应在 await 后
 * 检查 signal.aborted。传入 throwOnAbort: true 使 abort 抛出异常。
 * 传入 abortError 自定义抛出的错误（隐含 throwOnAbort: true）。
 */
export function sleep(
  ms: number,
  signal?: AbortSignal,
  opts?: { throwOnAbort?: boolean; abortError?: () => Error },
): Promise<void> {
  return new Promise((resolve, reject) => {
    // 先检查已中止状态（避免 timer 的暂时性死区问题）
    if (signal?.aborted) {
      if (opts?.throwOnAbort || opts?.abortError) {
        reject(opts.abortError?.() ?? new Error('aborted'));
      } else {
        resolve();
      }
      return;
    }

    const timer = setTimeout(
      (sig: AbortSignal | undefined, onAbort: () => void, res: () => void) => {
        sig?.removeEventListener('abort', onAbort);
        res();
      },
      ms,
      signal,
      onAbort,
      resolve,
    );

    function onAbort(): void {
      clearTimeout(timer);
      if (opts?.throwOnAbort || opts?.abortError) {
        reject(opts.abortError?.() ?? new Error('aborted'));
      } else {
        resolve();
      }
    }

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * 给 Promise 添加超时限制
 *
 * 如果 promise 在 ms 毫秒内未完成，以 Error(message) 拒绝。
 * 注意：这不会取消底层操作，只是让调用方提前得到控制权。
 */
export function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  message: string,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(
      (rej: (e: Error) => void, msg: string) => rej(new Error(msg)),
      ms,
      reject,
      message,
    );
    if (typeof timer === 'object') timer.unref?.();
  });
  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timer !== undefined) clearTimeout(timer);
  });
}
