/**
 * 第1层：基础设施层 - EventEmitter
 *
 * 核心职责：
 * - 类型安全的事件发射器
 * - on/off/once/emit/removeAllListeners
 */

type EventMap = Record<string, any[]>;
type EventKey<T extends EventMap> = string & keyof T;
type EventListener<T extends any[]> = (...args: T) => void;

export class EventEmitter<T extends EventMap> {
  private listeners: Map<keyof T, Set<EventListener<any>>> = new Map();

  on<K extends EventKey<T>>(event: K, listener: EventListener<T[K]>): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(listener);
  }

  off<K extends EventKey<T>>(event: K, listener: EventListener<T[K]>): void {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.delete(listener);
    }
  }

  once<K extends EventKey<T>>(event: K, listener: EventListener<T[K]>): void {
    const onceWrapper = (...args: T[K]) => {
      this.off(event, onceWrapper as EventListener<T[K]>);
      listener(...args);
    };
    this.on(event, onceWrapper as EventListener<T[K]>);
  }

  emit<K extends EventKey<T>>(event: K, ...args: T[K]): void {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      for (const listener of eventListeners) {
        listener(...args);
      }
    }
  }

  removeAllListeners<K extends EventKey<T>>(event?: K): void {
    if (event) {
      this.listeners.delete(event);
    } else {
      this.listeners.clear();
    }
  }
}
