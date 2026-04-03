/**
 * 第3层：业务逻辑层 - 防抖/节流
 *
 * 核心职责：
 * - 防抖：延迟执行，取消之前的调用
 * - 节流：限制执行频率
 */

export interface DebounceOptions {
  leading?: boolean;
  trailing?: boolean;
}

export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  ms: number,
  options: DebounceOptions = {}
): T {
  const { leading = false, trailing = true } = options;
  let timeoutId: NodeJS.Timeout | undefined;
  let lastArgs: any[] | undefined;

  return ((...args: any[]) => {
    lastArgs = args;

    if (!timeoutId && leading) {
      fn(...args);
    }

    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    timeoutId = setTimeout(() => {
      if (trailing && lastArgs) {
        fn(...lastArgs);
      }
      timeoutId = undefined;
      lastArgs = undefined;
    }, ms);
  }) as T;
}

export function throttle<T extends (...args: any[]) => any>(
  fn: T,
  ms: number
): T {
  let lastRun = 0;
  let timeoutId: NodeJS.Timeout | undefined;
  let lastArgs: any[] | undefined;

  return ((...args: any[]) => {
    const now = Date.now();
    lastArgs = args;

    if (now - lastRun >= ms) {
      fn(...args);
      lastRun = now;
      lastArgs = undefined;
    } else {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      timeoutId = setTimeout(() => {
        if (lastArgs) {
          fn(...lastArgs);
          lastRun = Date.now();
          lastArgs = undefined;
        }
        timeoutId = undefined;
      }, ms - (now - lastRun));
    }
  }) as T;
}
