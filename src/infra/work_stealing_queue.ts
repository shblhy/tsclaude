/**
 * 第1层：基础设施层 - WorkStealingQueue
 *
 * 核心职责：
 * - 工作窃取队列，双端队列实现
 * - 所有者从一端操作（push/pop），窃取者从另一端操作（steal）
 * - 用于并行任务调度，减少线程竞争
 */

export class WorkStealingQueue<T> {
  private items: T[] = [];

  push(item: T): void {
    this.items.push(item);
  }

  pop(): T | null {
    if (this.items.length === 0) {
      return null;
    }
    return this.items.pop()!;
  }

  steal(): T | null {
    if (this.items.length === 0) {
      return null;
    }
    return this.items.shift()!;
  }

  size(): number {
    return this.items.length;
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }
}
