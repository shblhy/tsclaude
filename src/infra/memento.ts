/**
 * 第1层：基础设施层 - Memento
 *
 * 核心职责：
 * - 备忘录模式
 * - 保存和恢复状态
 */

export class Memento<T> {
  constructor(private state: T) {}

  getState(): T {
    return this.state;
  }
}
