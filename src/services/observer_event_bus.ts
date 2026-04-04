/**
 * ObserverEventBus - 观察者事件总线
 *
 * 实现观察者模式（Observer Pattern）的事件总线。
 * 支持订阅、取消订阅、单次订阅和批量清除。
 */

type Observer<T> = (event: T) => void;

export class ObserverEventBus<T> {
  private observers = new Set<Observer<T>>();

  /** 订阅事件，返回取消订阅函数 */
  subscribe(observer: Observer<T>): () => void {
    this.observers.add(observer);
    return () => this.observers.delete(observer);
  }

  /** 订阅一次，触发后自动取消 */
  subscribeOnce(observer: Observer<T>): () => void {
    const wrapper: Observer<T> = (event) => {
      observer(event);
      this.observers.delete(wrapper);
    };
    this.observers.add(wrapper);
    return () => this.observers.delete(wrapper);
  }

  /** 发布事件给所有订阅者 */
  publish(event: T): void {
    for (const observer of [...this.observers]) {
      observer(event);
    }
  }

  /** 获取当前订阅者数量 */
  getSubscriberCount(): number {
    return this.observers.size;
  }

  /** 清除所有订阅者 */
  clear(): void {
    this.observers.clear();
  }
}
