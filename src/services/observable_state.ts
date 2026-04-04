/**
 * ObservableState - 可观察状态
 *
 * 包装一个值，当值变化时通知所有订阅者，支持取消订阅。
 */

type Subscriber<T> = (value: T) => void;

export class ObservableState<T> {
  private value: T;
  private subscribers: Set<Subscriber<T>> = new Set();

  constructor(initial: T) {
    this.value = initial;
  }

  get(): T {
    return this.value;
  }

  set(newValue: T): void {
    if (Object.is(this.value, newValue)) return;
    this.value = newValue;
    for (const sub of this.subscribers) {
      sub(newValue);
    }
  }

  update(transform: (current: T) => T): void {
    this.set(transform(this.value));
  }

  subscribe(subscriber: Subscriber<T>): () => void {
    this.subscribers.add(subscriber);
    return () => this.subscribers.delete(subscriber);
  }
}
