/**
 * EventBus - 事件总线
 *
 * 发布订阅模式，支持多事件类型、once 监听器和取消订阅。
 */
type Listener = (...args: any[]) => void;

export class EventBus {
  private listeners: Map<string, Set<Listener>> = new Map();

  on(event: string, listener: Listener): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(listener);
    return () => {
      this.listeners.get(event)?.delete(listener);
    };
  }

  once(event: string, listener: Listener): () => void {
    const wrapper: Listener = (...args) => {
      listener(...args);
      this.listeners.get(event)?.delete(wrapper);
    };
    return this.on(event, wrapper);
  }

  emit(event: string, ...args: any[]): void {
    const set = this.listeners.get(event);
    if (!set) return;
    for (const listener of [...set]) {
      listener(...args);
    }
  }

  off(event: string): void {
    this.listeners.delete(event);
  }

  listenerCount(event: string): number {
    return this.listeners.get(event)?.size ?? 0;
  }
}
