/**
 * PriorityQueue - 优先级队列
 *
 * 按优先级排序的队列，高优先级的元素先出队。
 * 使用有序数组实现，适合中小规模场景。
 */
interface QueueEntry<T> {
  value: T;
  priority: number;
}

export class PriorityQueue<T = unknown> {
  private items: QueueEntry<T>[] = [];

  enqueue(value: T, priority: number): void {
    this.items.push({ value, priority });
    this.items.sort((a, b) => b.priority - a.priority);
  }

  dequeue(): T | undefined {
    if (this.isEmpty()) return undefined;
    return this.items.shift()!.value;
  }

  peek(): T | undefined {
    return this.items[0]?.value;
  }

  size(): number {
    return this.items.length;
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }

  clear(): void {
    this.items = [];
  }
}
