/**
 * PriorityQueue - 优先队列（二叉堆实现）
 *
 * 泛型优先队列，支持自定义比较函数。
 * 使用最小堆实现，dequeue 返回比较值最小的元素。
 */

export interface PriorityItem<T> {
  priority: number;
  value: T;
}

type Comparator<T> = (a: PriorityItem<T>, b: PriorityItem<T>) => number;

export class PriorityQueue<T> {
  private heap: PriorityItem<T>[] = [];

  constructor(private readonly comparator: Comparator<T>) {}

  /** 入队 */
  enqueue(item: PriorityItem<T>): void {
    this.heap.push(item);
    this.bubbleUp(this.heap.length - 1);
  }

  /** 出队（返回优先级最高的元素） */
  dequeue(): PriorityItem<T> | undefined {
    if (this.heap.length === 0) return undefined;
    const top = this.heap[0];
    const last = this.heap.pop()!;
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this.sinkDown(0);
    }
    return top;
  }

  /** 查看队首元素（不移除） */
  peek(): PriorityItem<T> | undefined {
    return this.heap[0];
  }

  /** 队列大小 */
  size(): number {
    return this.heap.length;
  }

  /** 是否为空 */
  isEmpty(): boolean {
    return this.heap.length === 0;
  }

  /** 清空队列 */
  clear(): void {
    this.heap = [];
  }

  private bubbleUp(i: number): void {
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (this.comparator(this.heap[i], this.heap[parent]) < 0) {
        [this.heap[i], this.heap[parent]] = [this.heap[parent], this.heap[i]];
        i = parent;
      } else break;
    }
  }

  private sinkDown(i: number): void {
    const n = this.heap.length;
    while (true) {
      let smallest = i;
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      if (l < n && this.comparator(this.heap[l], this.heap[smallest]) < 0) smallest = l;
      if (r < n && this.comparator(this.heap[r], this.heap[smallest]) < 0) smallest = r;
      if (smallest === i) break;
      [this.heap[i], this.heap[smallest]] = [this.heap[smallest], this.heap[i]];
      i = smallest;
    }
  }
}
