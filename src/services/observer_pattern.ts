/**
 * ObserverPattern
 *
 * 对应 Claude Code 事件驱动架构的观察者模式实现。
 * 提供类 RxJS 风格的 Observable，支持多播、取消订阅和生命周期通知。
 */

export interface Observer<T> {
  next: (value: T) => void;
  error?: (err: Error) => void;
  complete?: () => void;
}

export interface Subscription {
  unsubscribe(): void;
}

export class Observable<T> {
  private readonly observers: Set<Observer<T>> = new Set();
  private _completed = false;

  subscribe(observer: Observer<T>): Subscription {
    this.observers.add(observer);
    return {
      unsubscribe: () => {
        this.observers.delete(observer);
      },
    };
  }

  emit(value: T): void {
    if (this._completed) return;
    for (const observer of this.observers) {
      observer.next(value);
    }
  }

  error(err: Error): void {
    if (this._completed) return;
    for (const observer of this.observers) {
      observer.error?.(err);
    }
  }

  complete(): void {
    if (this._completed) return;
    this._completed = true;
    for (const observer of this.observers) {
      observer.complete?.();
    }
  }

  get subscriberCount(): number {
    return this.observers.size;
  }
}
