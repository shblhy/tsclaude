/**
 * 第1层：基础设施层 - CombinedAbortSignal 组合中止信号
 *
 * 对应 Claude Code 的 combinedAbortSignal.ts
 *
 * 核心职责：
 * - 合并多个 AbortSignal + 可选超时为一个 signal
 * - 任一源 abort 或超时到期 → combined abort
 * - cleanup 函数移除监听器并清除 timer（防泄漏）
 * - 使用 setTimeout 替代 AbortSignal.timeout（Bun 下避免内存累积）
 */

import { createAbortController } from './abort_controller.js';

/**
 * 创建组合 AbortSignal。
 *
 * signal / signalB 任一 abort → combined abort。
 * timeoutMs 到期 → combined abort。
 * 返回 cleanup 函数清理所有监听器和 timer。
 */
export function createCombinedAbortSignal(
  signal: AbortSignal | undefined,
  opts?: { signalB?: AbortSignal; timeoutMs?: number },
): { signal: AbortSignal; cleanup: () => void } {
  const { signalB, timeoutMs } = opts ?? {};
  const combined = createAbortController();

  // 快速路径：已 abort
  if (signal?.aborted || signalB?.aborted) {
    combined.abort();
    return { signal: combined.signal, cleanup: () => {} };
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  const abortCombined = () => {
    if (timer !== undefined) clearTimeout(timer);
    combined.abort();
  };

  if (timeoutMs !== undefined) {
    timer = setTimeout(abortCombined, timeoutMs);
    if (typeof timer === 'object' && 'unref' in timer) {
      (timer as NodeJS.Timeout).unref?.();
    }
  }

  signal?.addEventListener('abort', abortCombined);
  signalB?.addEventListener('abort', abortCombined);

  const cleanup = () => {
    if (timer !== undefined) clearTimeout(timer);
    signal?.removeEventListener('abort', abortCombined);
    signalB?.removeEventListener('abort', abortCombined);
  };

  return { signal: combined.signal, cleanup };
}
