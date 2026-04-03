/**
 * MinHeap - 最小堆（优先队列）
 *
 * 基于数组实现的最小堆，支持 O(log n) 插入/弹出，O(1) 查看最小值。
 * 支持自定义比较函数，可用作通用优先队列。
 */

export class MinHeap<T> {
  private heap: T[] = [];
  private readonly compare: (a: T, b: T) => number;

  /** @param compare 返回负数表示 a 优先于 b（默认按数值比较） */
  constructor(compare?: (a: T, b: T) => number) {
    this.compare = compare ?? ((a, b) => (a as unknown as number) - (b as unknown as number));
  }

  /** 插入元素 */
  push(item: T): void {
    this.heap.push(item);
    this.bubbleUp(this.heap.length - 1);
  }

  /** 弹出最小元素 */
  pop(): T | undefined {
    if (this.heap.length === 0) return undefined;
    const min = this.heap[0];
    const last = this.heap.pop()!;
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this.sinkDown(0);
    }
    return min;
  }

  /** 查看最小元素（不弹出） */
  peek(): T | undefined {
    return this.heap[0];
  }

  /** 获取元素数量 */
  get size(): number {
    return this.heap.length;
  }

  /** 是否为空 */
  isEmpty(): boolean {
    return this.heap.length === 0;
  }

  /** 清空堆 */
  clear(): void {
    this.heap = [];
  }

  /** 转为排序数组（不修改堆） */
  toSortedArray(): T[] {
    const copy = new MinHeap<T>(this.compare);
    copy.heap = [...this.heap];
    const result: T[] = [];
    while (!copy.isEmpty()) result.push(copy.pop()!);
    return result;
  }

  private bubbleUp(i: number): void {
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (this.compare(this.heap[i], this.heap[parent]) < 0) {
        [this.heap[i], this.heap[parent]] = [this.heap[parent], this.heap[i]];
        i = parent;
      } else break;
    }
  }

  private sinkDown(i: number): void {
    const n = this.heap.length;
    while (true) {
      let smallest = i;
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      if (left < n && this.compare(this.heap[left], this.heap[smallest]) < 0) smallest = left;
      if (right < n && this.compare(this.heap[right], this.heap[smallest]) < 0) smallest = right;
      if (smallest !== i) {
        [this.heap[i], this.heap[smallest]] = [this.heap[smallest], this.heap[i]];
        i = smallest;
      } else break;
    }
  }
}
