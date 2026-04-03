/**
 * ReactiveStream - 响应式数据流
 *
 * 简单的观察者模式实现，支持数据流变换和组合。
 * 类似 RxJS 的核心概念：Observable、操作符（map/filter/take）。
 */

export type Observer<T> = {
  next: (value: T) => void;
  error?: (err: Error) => void;
  complete?: () => void;
};

export type Unsubscribe = () => void;

export class ReactiveStream<T> {
  private subscribers: Array<Observer<T>> = [];
  private _completed = false;

  /** 订阅数据流 */
  subscribe(observer: Observer<T>): Unsubscribe {
    if (this._completed) {
      observer.complete?.();
      return () => {};
    }
    this.subscribers.push(observer);
    return () => {
      this.subscribers = this.subscribers.filter(s => s !== observer);
    };
  }

  /** 发出值 */
  next(value: T): void {
    if (this._completed) return;
    for (const sub of [...this.subscribers]) {
      try {
        sub.next(value);
      } catch (err) {
        sub.error?.(err instanceof Error ? err : new Error(String(err)));
      }
    }
  }

  /** 发出错误 */
  error(err: Error): void {
    for (const sub of [...this.subscribers]) {
      sub.error?.(err);
    }
  }

  /** 完成流 */
  complete(): void {
    if (this._completed) return;
    this._completed = true;
    for (const sub of [...this.subscribers]) {
      sub.complete?.();
    }
    this.subscribers = [];
  }

  /** 是否已完成 */
  get completed(): boolean {
    return this._completed;
  }

  /** 变换：map */
  map<U>(fn: (v: T) => U): ReactiveStream<U> {
    const output = new ReactiveStream<U>();
    this.subscribe({
      next: v => output.next(fn(v)),
      error: e => output.error(e),
      complete: () => output.complete(),
    });
    return output;
  }

  /** 过滤：filter */
  filter(pred: (v: T) => boolean): ReactiveStream<T> {
    const output = new ReactiveStream<T>();
    this.subscribe({
      next: v => { if (pred(v)) output.next(v); },
      error: e => output.error(e),
      complete: () => output.complete(),
    });
    return output;
  }

  /** 限制：take(n) - 只取前 n 个值 */
  take(n: number): ReactiveStream<T> {
    const output = new ReactiveStream<T>();
    let count = 0;
    const unsub = this.subscribe({
      next: v => {
        if (count < n) {
          output.next(v);
          count++;
          if (count >= n) { output.complete(); unsub(); }
        }
      },
      error: e => output.error(e),
      complete: () => output.complete(),
    });
    return output;
  }

  /** 从数组创建一次性数据流 */
  static from<T>(values: T[]): ReactiveStream<T> {
    const stream = new ReactiveStream<T>();
    Promise.resolve().then(() => {
      for (const v of values) stream.next(v);
      stream.complete();
    });
    return stream;
  }
}
