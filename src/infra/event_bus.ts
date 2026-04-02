/**
 * 第1层：基础设施层 - 事件总线
 *
 * 轻量级发布-订阅事件系统：
 * - on/off/once 订阅管理
 * - emit 发布（同步）
 * - * 通配符订阅所有事件
 * - 返回取消函数
 * - 重入安全
 */

type Listener = (data: any, eventName?: string) => void;

export class EventBus {
  private listeners = new Map<string, Listener[]>();

  /** 订阅事件，返回取消函数 */
  on(event: string, listener: Listener): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(listener);

    return () => {
      const list = this.listeners.get(event);
      if (list) {
        const idx = list.indexOf(listener);
        if (idx >= 0) list.splice(idx, 1);
      }
    };
  }

  /** 订阅一次 */
  once(event: string, listener: Listener): () => void {
    const unsub = this.on(event, (data, eventName) => {
      unsub();
      listener(data, eventName);
    });
    return unsub;
  }

  /** 移除指定事件的所有监听器 */
  off(event: string): void {
    this.listeners.delete(event);
  }

  /** 移除所有监听器 */
  removeAllListeners(): void {
    this.listeners.clear();
  }

  /** 发布事件 */
  emit(event: string, data: any): void {
    // 先通知具名订阅者
    const list = this.listeners.get(event);
    if (list) {
      // 复制一份防止 once 修改导致遍历问题
      for (const fn of [...list]) {
        fn(data, event);
      }
    }

    // 再通知通配符订阅者
    if (event !== '*') {
      const wildcards = this.listeners.get('*');
      if (wildcards) {
        for (const fn of [...wildcards]) {
          fn(data, event);
        }
      }
    }
  }

  /** 指定事件的监听器数量 */
  listenerCount(event: string): number {
    return this.listeners.get(event)?.length ?? 0;
  }

  /** 获取所有有监听器的事件名 */
  eventNames(): string[] {
    return [...this.listeners.keys()].filter(k => (this.listeners.get(k)?.length ?? 0) > 0);
  }
}
