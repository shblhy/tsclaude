/**
 * 第3层：服务层 - 异步事件发射器
 *
 * 支持异步监听器的事件系统：
 * - 监听器可以是异步函数
 * - emit 等待所有监听器完成
 * - 错误隔离：一个监听器失败不影响其他
 * - 类型安全
 */

type EventMap = Record<string, any[]>;
type EventKey<T extends EventMap> = string & keyof T;
type AsyncEventListener<T extends any[]> = (...args: T) => Promise<void> | void;

export class AsyncEventEmitter<T extends EventMap> {
  private listeners: Map<keyof T, Set<AsyncEventListener<any>>> = new Map();

  on<K extends EventKey<T>>(event: K, listener: AsyncEventListener<T[K]>): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(listener);
  }

  off<K extends EventKey<T>>(event: K, listener: AsyncEventListener<T[K]>): void {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.delete(listener);
    }
  }

  once<K extends EventKey<T>>(event: K, listener: AsyncEventListener<T[K]>): void {
    const onceWrapper = async (...args: T[K]) => {
      this.off(event, onceWrapper as AsyncEventListener<T[K]>);
      await listener(...args);
    };
    this.on(event, onceWrapper as AsyncEventListener<T[K]>);
  }

  async emit<K extends EventKey<T>>(event: K, ...args: T[K]): Promise<void> {
    const eventListeners = this.listeners.get(event);
    if (!eventListeners) return;

    const promises: Promise<void>[] = [];
    for (const listener of eventListeners) {
      promises.push(
        Promise.resolve(listener(...args)).catch(() => {})
      );
    }

    await Promise.all(promises);
  }

  removeAllListeners<K extends EventKey<T>>(event?: K): void {
    if (event) {
      this.listeners.delete(event);
    } else {
      this.listeners.clear();
    }
  }

  listenerCount<K extends EventKey<T>>(event: K): number {
    return this.listeners.get(event)?.size ?? 0;
  }
}
