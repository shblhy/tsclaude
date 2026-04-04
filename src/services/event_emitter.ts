/**
 * EventEmitter - 类型安全的事件发射器
 *
 * 支持泛型事件映射，提供 on/once/off/emit 标准接口。
 */

type EventMap = Record<string, unknown>;
type Listener<T> = (payload: T) => void;

export class EventEmitter<Events extends EventMap> {
  private listeners = new Map<string, Listener<unknown>[]>();

  /** 注册持久监听器 */
  on<K extends keyof Events & string>(event: K, listener: Listener<Events[K]>): this {
    const list = this.listeners.get(event) ?? [];
    list.push(listener as Listener<unknown>);
    this.listeners.set(event, list);
    return this;
  }

  /** 注册一次性监听器 */
  once<K extends keyof Events & string>(event: K, listener: Listener<Events[K]>): this {
    const wrapper: Listener<Events[K]> = (payload) => {
      this.off(event, wrapper);
      listener(payload);
    };
    return this.on(event, wrapper);
  }

  /** 移除监听器 */
  off<K extends keyof Events & string>(event: K, listener: Listener<Events[K]>): this {
    const list = this.listeners.get(event);
    if (list) {
      this.listeners.set(event, list.filter(l => l !== (listener as Listener<unknown>)));
    }
    return this;
  }

  /** 触发事件 */
  emit<K extends keyof Events & string>(event: K, payload: Events[K]): void {
    const list = this.listeners.get(event) ?? [];
    for (const listener of [...list]) {
      listener(payload);
    }
  }

  /** 获取指定事件的监听器数量 */
  listenerCount<K extends keyof Events & string>(event: K): number {
    return this.listeners.get(event)?.length ?? 0;
  }

  /** 移除指定事件的所有监听器 */
  removeAllListeners<K extends keyof Events & string>(event: K): void {
    this.listeners.delete(event);
  }
}
