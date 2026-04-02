/**
 * 第1层：基础设施层 - Signal 事件原语
 *
 * 对应 Claude Code 的 signal.ts
 *
 * 核心职责：
 * - 轻量级事件订阅/发布原语
 * - 替代散落各处的手工 Set<listener> 模式
 * - 无状态，仅传递事件通知和参数
 *
 * 使用示例：
 *   const changed = createSignal<[string]>()
 *   const unsub = changed.subscribe(name => console.log(name))
 *   changed.emit('settings')
 *   unsub()
 */

export type Signal<Args extends unknown[] = []> = {
  /** 订阅监听器，返回取消订阅函数 */
  subscribe: (listener: (...args: Args) => void) => () => void;
  /** 通知所有订阅者 */
  emit: (...args: Args) => void;
  /** 清除所有订阅 */
  clear: () => void;
};

export function createSignal<Args extends unknown[] = []>(): Signal<Args> {
  const listeners = new Set<(...args: Args) => void>();
  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    emit(...args) {
      for (const listener of listeners) listener(...args);
    },
    clear() {
      listeners.clear();
    },
  };
}
