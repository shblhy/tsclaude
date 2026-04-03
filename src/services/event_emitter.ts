/**
 * TypedEventEmitter - 类型安全事件发射器
 *
 * 泛型参数 Events 为事件名到载荷类型的映射，例如：
 *   new TypedEventEmitter<{ click: MouseEvent; change: string }>()
 *
 * 支持 on / once / off / emit / removeAllListeners / listenerCount / eventNames
 */

type EventMap = Record<string, unknown>;
type Listener<T> = (payload: T) => void;

interface ListenerEntry<T> {
  fn: Listener<T>;
  once: boolean;
}

export class TypedEventEmitter<Events extends EventMap> {
  private listeners = new Map<keyof Events, ListenerEntry<unknown>[]>();

  /** 注册持久监听器 */
  on<K extends keyof Events>(event: K, listener: Listener<Events[K]>): this {
    this.addListener(event, listener, false);
    return this;
  }

  /** 注册一次性监听器（触发一次后自动移除） */
  once<K extends keyof Events>(event: K, listener: Listener<Events[K]>): this {
    this.addListener(event, listener, true);
    return this;
  }

  /** 移除指定监听器 */
  off<K extends keyof Events>(event: K, listener: Listener<Events[K]>): this {
    const list = this.listeners.get(event);
    if (!list) return this;
    const idx = list.findIndex((e) => e.fn === (listener as Listener<unknown>));
    if (idx !== -1) list.splice(idx, 1);
    return this;
  }

  /** 触发事件并传递载荷 */
  emit<K extends keyof Events>(event: K, payload: Events[K]): boolean {
    const list = this.listeners.get(event);
    if (!list || list.length === 0) return false;
    // 先复制，避免在触发过程中修改原数组
    const toCall = [...list];
    for (const entry of toCall) {
      entry.fn(payload as unknown);
      if (entry.once) {
        this.off(event, entry.fn as Listener<Events[K]>);
      }
    }
    return true;
  }

  /** 移除某个事件（或所有事件）的所有监听器 */
  removeAllListeners<K extends keyof Events>(event?: K): this {
    if (event === undefined) {
      this.listeners.clear();
    } else {
      this.listeners.delete(event);
    }
    return this;
  }

  /** 返回某事件的监听器数量 */
  listenerCount<K extends keyof Events>(event: K): number {
    return this.listeners.get(event)?.length ?? 0;
  }

  /** 返回所有已注册事件名 */
  eventNames(): (keyof Events)[] {
    return Array.from(this.listeners.keys());
  }

  private addListener<K extends keyof Events>(
    event: K,
    listener: Listener<Events[K]>,
    once: boolean
  ): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push({
      fn: listener as Listener<unknown>,
      once,
    });
  }
}
