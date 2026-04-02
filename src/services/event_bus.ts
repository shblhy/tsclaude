/**
 * 第3层：服务层 - EventBus
 *
 * 核心职责：
 * - 全局事件总线
 * - 支持通配符订阅
 */

type EventHandler<T = any> = (data: T) => void;

export class EventBus {
  private handlers = new Map<string, Set<EventHandler>>();

  subscribe<T = any>(event: string, handler: EventHandler<T>): () => void {
    if (!this.handlers.has(event)) {
      this.handlers.set(event, new Set());
    }
    this.handlers.get(event)!.add(handler);

    return () => {
      this.handlers.get(event)?.delete(handler);
    };
  }

  once<T = any>(event: string, handler: EventHandler<T>): void {
    const wrapper = (data: T) => {
      handler(data);
      this.handlers.get(event)?.delete(wrapper);
    };
    this.subscribe(event, wrapper);
  }

  publish<T = any>(event: string, data: T): void {
    const handlers = this.handlers.get(event);
    if (handlers) {
      for (const handler of handlers) {
        handler(data);
      }
    }

    const wildcardHandlers = this.handlers.get('*');
    if (wildcardHandlers) {
      for (const handler of wildcardHandlers) {
        handler({ event, data });
      }
    }
  }

  clear(event?: string): void {
    if (event) {
      this.handlers.delete(event);
    } else {
      this.handlers.clear();
    }
  }
}
