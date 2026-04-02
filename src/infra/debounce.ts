/**
 * 第1层：基础设施层 - Debounce 与 Throttle
 *
 * 核心职责：
 * - debounce（防抖）
 * - throttle（节流）
 */

export interface DebounceOptions {
  leading?: boolean;
  trailing?: boolean;
}

export interface DebouncedFunction<T extends (...args: any[]) => any> {
  (...args: Parameters<T>): void;
  cancel(): void;
  flush(): void;
}

/**
 * 防抖：延迟执行，多次调用只执行最后一次
 */
export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  wait: number,
  options: DebounceOptions = {},
): DebouncedFunction<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let lastArgs: Parameters<T> | undefined;
  let lastCallTime: number | undefined;
  let result: ReturnType<T> | undefined;

  const leading = options.leading ?? false;
  const trailing = options.trailing ?? true;

  function invokeFunc(args: Parameters<T>): void {
    result = fn(...args);
    lastArgs = undefined;
  }

  function startTimer(pendingArgs: Parameters<T>, wait: number): void {
    timer = setTimeout(() => {
      timer = undefined;
      if (trailing && lastArgs) {
        invokeFunc(lastArgs);
      }
    }, wait);
  }

  function cancel(): void {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
    lastArgs = undefined;
    lastCallTime = undefined;
  }

  function flush(): void {
    if (timer !== undefined && lastArgs) {
      clearTimeout(timer);
      timer = undefined;
      invokeFunc(lastArgs);
    }
  }

  function debounced(...args: Parameters<T>): void {
    const time = Date.now();
    const isInvoking = lastCallTime === undefined;

    lastCallTime = time;

    if (isInvoking && leading) {
      invokeFunc(args);
      if (!trailing) {
        return;
      }
    }

    lastArgs = args;

    if (timer !== undefined) {
      clearTimeout(timer);
    }

    startTimer(args, wait);
  }

  debounced.cancel = cancel;
  debounced.flush = flush;

  return debounced;
}

/**
 * 节流：限制执行频率，固定时间内只执行一次
 */
export function throttle<T extends (...args: any[]) => any>(
  fn: T,
  wait: number,
): DebouncedFunction<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let lastArgs: Parameters<T> | undefined;
  let lastCallTime: number | undefined;

  function invokeFunc(args: Parameters<T>): void {
    fn(...args);
    lastCallTime = Date.now();
    lastArgs = undefined;
  }

  function cancel(): void {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
    lastArgs = undefined;
    lastCallTime = undefined;
  }

  function flush(): void {
    if (timer !== undefined && lastArgs) {
      clearTimeout(timer);
      timer = undefined;
      invokeFunc(lastArgs);
    }
  }

  function throttled(...args: Parameters<T>): void {
    const time = Date.now();

    if (lastCallTime === undefined) {
      invokeFunc(args);
      return;
    }

    const timeSinceLastCall = time - lastCallTime;

    if (timeSinceLastCall >= wait) {
      if (timer !== undefined) {
        clearTimeout(timer);
        timer = undefined;
      }
      invokeFunc(args);
    } else {
      lastArgs = args;
      if (timer === undefined) {
        timer = setTimeout(() => {
          timer = undefined;
          if (lastArgs) {
            invokeFunc(lastArgs);
          }
        }, wait - timeSinceLastCall);
      }
    }
  }

  throttled.cancel = cancel;
  throttled.flush = flush;

  return throttled;
}
