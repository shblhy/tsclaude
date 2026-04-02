/**
 * 第1层：基础设施层 - AbortController 工具
 *
 * 核心职责：
 * - 创建超时 AbortSignal
 * - 组合多个 AbortSignal
 */

export function createTimeoutSignal(ms: number): AbortSignal {
  const controller = new AbortController();
  setTimeout(() => controller.abort(), ms);
  return controller.signal;
}

export function combineSignals(signals: AbortSignal[]): AbortSignal {
  const controller = new AbortController();

  if (signals.length === 0) {
    return controller.signal;
  }

  for (const signal of signals) {
    if (signal.aborted) {
      controller.abort();
      return controller.signal;
    }

    signal.addEventListener('abort', () => controller.abort(), { once: true });
  }

  return controller.signal;
}
