/**
 * 第4层：工具层 - 事件发射器
 *
 * 对应 Claude Code 的 src/tools/event-emitter.ts
 *
 * 功能：
 * - 事件注册和触发
 * - 支持多个监听器
 * - once 一次性监听
 * - 移除监听器
 * - 监听器计数
 */

type EventHandler = (...args: any[]) => void;

export class EventEmitter {
  private events: Map<string, EventHandler[]> = new Map();

  on(event: string, handler: EventHandler): void {
    if (!this.events.has(event)) {
      this.events.set(event, []);
    }
    this.events.get(event)!.push(handler);
  }

  off(event: string, handler: EventHandler): void {
    const handlers = this.events.get(event);
    if (handlers) {
      const index = handlers.indexOf(handler);
      if (index !== -1) {
        handlers.splice(index, 1);
      }
    }
  }

  emit(event: string, ...args: any[]): void {
    const handlers = this.events.get(event);
    if (handlers) {
      for (const handler of handlers) {
        handler(...args);
      }
    }
  }

  once(event: string, handler: EventHandler): void {
    const wrapper = (...args: any[]) => {
      handler(...args);
      this.off(event, wrapper);
    };
    this.on(event, wrapper);
  }

  removeAllListeners(event: string): void {
    this.events.delete(event);
  }

  listenerCount(event: string): number {
    return this.events.get(event)?.length || 0;
  }
}
