/**
 * 第1层：基础设施层 - Observable
 *
 * 核心职责：
 * - 可观察对象，响应式编程模式
 * - 支持 next/error/complete 事件
 * - 支持 map/filter 操作符
 * - 支持多个订阅者
 */

type Observer<T> = {
  next?: (value: T) => void;
  error?: (error: Error) => void;
  complete?: () => void;
};

type Subscription = {
  unsubscribe: () => void;
};

export class Observable<T> {
  private observers: Observer<T>[] = [];

  subscribe(
    next?: (value: T) => void,
    error?: (error: Error) => void,
    complete?: () => void
  ): Subscription {
    const observer = { next, error, complete };
    this.observers.push(observer);
    return {
      unsubscribe: () => {
        const index = this.observers.indexOf(observer);
        if (index !== -1) this.observers.splice(index, 1);
      }
    };
  }

  next(value: T): void {
    for (const observer of this.observers) {
      observer.next?.(value);
    }
  }

  error(error: Error): void {
    for (const observer of this.observers) {
      observer.error?.(error);
    }
  }

  complete(): void {
    for (const observer of this.observers) {
      observer.complete?.();
    }
  }

  map<U>(fn: (value: T) => U): Observable<U> {
    const mapped = new Observable<U>();
    this.subscribe(value => mapped.next(fn(value)));
    return mapped;
  }

  filter(fn: (value: T) => boolean): Observable<T> {
    const filtered = new Observable<T>();
    this.subscribe(value => {
      if (fn(value)) filtered.next(value);
    });
    return filtered;
  }
}
