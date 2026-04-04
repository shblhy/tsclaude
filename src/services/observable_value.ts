/**
 * ObservableValue - 可观察值
 *
 * 响应式值容器，值变化时通知所有订阅者。
 */
export class ObservableValue<T> {
  private value: T;
  private subscribers: Set<(value: T) => void> = new Set();

  constructor(initialValue: T) {
    this.value = initialValue;
  }

  get(): T {
    return this.value;
  }

  set(newValue: T): void {
    if (newValue === this.value) return;
    this.value = newValue;
    for (const sub of this.subscribers) {
      sub(newValue);
    }
  }

  subscribe(callback: (value: T) => void): () => void {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  map<U>(transform: (value: T) => U): ObservableValue<U> {
    const derived = new ObservableValue<U>(transform(this.value));
    this.subscribe((val) => derived.set(transform(val)));
    return derived;
  }
}
