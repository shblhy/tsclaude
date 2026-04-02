/**
 * 第1层：基础设施层 - Sleep 与 WithTimeout 异步工具
 *
 * 对应 Claude Code 的 sleep.ts
 *
 * 核心职责：
 * - abort-responsive sleep（可被 AbortSignal 中断）
 * - withTimeout（promise 超时竞速）
 */

/**
 * Abort-responsive sleep。
 *
 * 默认 abort 静默 resolve；传 throwOnAbort: true 则 reject。
 * 传 abortError 自定义 reject 错误（隐含 throwOnAbort: true）。
 */
export function sleep(
  ms: number,
  signal?: AbortSignal,
  opts?: { throwOnAbort?: boolean; abortError?: () => Error; unref?: boolean },
): Promise<void> {
  return new Promise((resolve, reject) => {
    // 快速路径：signal 已 abort
    if (signal?.aborted) {
      if (opts?.throwOnAbort || opts?.abortError) {
        reject(opts.abortError?.() ?? new Error('aborted'));
      } else {
        resolve();
      }
      return;
    }

    const timer = setTimeout(
      (sig: AbortSignal | undefined, handler: () => void, res: () => void) => {
        sig?.removeEventListener('abort', handler);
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

    if (opts?.unref && typeof timer === 'object' && 'unref' in timer) {
      (timer as NodeJS.Timeout).unref();
    }
  });
}

function rejectWithTimeout(reject: (e: Error) => void, message: string): void {
  reject(new Error(message));
}

/**
 * Race a promise against a timeout。
 *
 * promise 在 ms 内未 settle 则 reject（Error(message)）。
 * 不取消底层工作，只返回控制权。
 */
export function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  message: string,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(rejectWithTimeout, ms, reject, message);
    if (typeof timer === 'object' && 'unref' in timer) {
      (timer as NodeJS.Timeout).unref?.();
    }
  });
  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timer !== undefined) clearTimeout(timer);
  });
}
