/**
 * 第1层：基础设施层 - 节流/防抖工具
 *
 * 通用的函数调用频率控制：
 * - throttle: 限制函数在时间窗口内最多执行一次
 * - debounce: 延迟执行，连续调用只执行最后一次
 * - 支持 leading/trailing 模式
 * - cancel/flush 控制
 */

export interface ThrottleOptions {
  /** 尾部执行（时间窗口结束时再执行一次），默认 false */
  trailing?: boolean;
}

export interface DebounceOptions {
  /** 前导执行（首次调用立即执行），默认 false */
  leading?: boolean;
}

export interface ThrottledFn<T extends (...args: any[]) => any> {
  (...args: Parameters<T>): void;
  cancel(): void;
}

export interface DebouncedFn<T extends (...args: any[]) => any> {
  (...args: Parameters<T>): void;
  cancel(): void;
  flush(): void;
  pending: boolean;
}

/** 节流：限制函数在 delayMs 内最多执行一次 */
export function throttle<T extends (...args: any[]) => any>(
  fn: T,
  delayMs: number,
  options: ThrottleOptions = {},
): ThrottledFn<T> {
  let lastCallTime = 0;
  let trailingTimer: ReturnType<typeof setTimeout> | undefined;
  let lastArgs: Parameters<T> | undefined;

  const throttled = function(this: any, ...args: Parameters<T>) {
    const now = Date.now();
    lastArgs = args;

    if (now - lastCallTime >= delayMs) {
      lastCallTime = now;
      fn.apply(this, args);
    }

    // trailing: 设置定时器在窗口结束时执行
    if (options.trailing) {
      if (trailingTimer) clearTimeout(trailingTimer);
      trailingTimer = setTimeout(() => {
        const timeSinceLastCall = Date.now() - lastCallTime;
        if (timeSinceLastCall >= delayMs && lastArgs) {
          lastCallTime = Date.now();
          fn.apply(this, lastArgs);
        }
        trailingTimer = undefined;
      }, delayMs);
    }
  } as ThrottledFn<T>;

  throttled.cancel = () => {
    if (trailingTimer) {
      clearTimeout(trailingTimer);
      trailingTimer = undefined;
    }
    lastArgs = undefined;
  };

  return throttled;
}

/** 防抖：延迟执行，连续调用重置计时器 */
export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  delayMs: number,
  options: DebounceOptions = {},
): DebouncedFn<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let lastArgs: Parameters<T> | undefined;
  let leadingCalled = false;

  const debounced = function(this: any, ...args: Parameters<T>) {
    lastArgs = args;

    // leading: 首次调用立即执行
    if (options.leading && !leadingCalled) {
      leadingCalled = true;
      fn.apply(this, args);
    }

    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      // trailing 执行（如果 leading 已执行，也会在结尾再执行一次）
      if (!options.leading || leadingCalled) {
        fn.apply(this, lastArgs!);
      }
      timer = undefined;
      leadingCalled = false;
    }, delayMs);
  } as DebouncedFn<T>;

  debounced.cancel = () => {
    if (timer) {
      clearTimeout(timer);
      timer = undefined;
    }
    leadingCalled = false;
    lastArgs = undefined;
  };

  debounced.flush = () => {
    if (timer) {
      clearTimeout(timer);
      timer = undefined;
    }
    if (lastArgs) {
      fn.apply(undefined, lastArgs);
      lastArgs = undefined;
      leadingCalled = false;
    }
  };

  Object.defineProperty(debounced, 'pending', {
    get: () => timer !== undefined,
  });

  return debounced;
}
