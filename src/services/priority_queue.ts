/**
 * 消息优先级队列
 *
 * 按优先级排序的队列，数值越大优先级越高。
 * 相同优先级按 FIFO 顺序。
 * 功能：
 * - enqueue(value, priority) 入队
 * - dequeue() 出队（返回最高优先级）
 * - peek() 查看队首（不移除）
 * - size() / isEmpty() / clear()
 * - toArray() 返回按优先级排序的数组
 */

/** 队列项 */
export interface QueueItem<T> {
  /** 值 */
  value: T;
  /** 优先级（数值越大越高） */
  priority: number;
  /** 插入序号（用于 FIFO） */
  sequence: number;
}

/**
 * 优先级队列（最大堆实现）
 */
export class PriorityQueue<T> {
  private heap: QueueItem<T>[] = [];
  private sequenceCounter = 0;

  /**
   * 入队
   */
  enqueue(value: T, priority: number): void {
    const item: QueueItem<T> = {
      value,
      priority,
      sequence: this.sequenceCounter++,
    };
    this.heap.push(item);
    this.bubbleUp(this.heap.length - 1);
  }

  /**
   * 出队（返回最高优先级）
   */
  dequeue(): QueueItem<T> | undefined {
    if (this.heap.length === 0) return undefined;
    if (this.heap.length === 1) return this.heap.pop();

    const top = this.heap[0];
    this.heap[0] = this.heap.pop()!;
    this.bubbleDown(0);
    return top;
  }

  /**
   * 查看队首（不移除）
   */
  peek(): QueueItem<T> | undefined {
    return this.heap[0];
  }

  /**
   * 队列大小
   */
  size(): number {
    return this.heap.length;
  }

  /**
   * 是否为空
   */
  isEmpty(): boolean {
    return this.heap.length === 0;
  }

  /**
   * 清空队列
   */
  clear(): void {
    this.heap = [];
    this.sequenceCounter = 0;
  }

  /**
   * 转为数组（按优先级排序，不修改队列）
   */
  toArray(): QueueItem<T>[] {
    return [...this.heap].sort((a, b) => {
      if (a.priority !== b.priority) return b.priority - a.priority;
      return a.sequence - b.sequence;
    });
  }

  // ─── 堆操作 ──────────────────────────────────────────────────

  private bubbleUp(idx: number): void {
    while (idx > 0) {
      const parentIdx = Math.floor((idx - 1) / 2);
      if (this.compare(this.heap[idx], this.heap[parentIdx]) <= 0) break;
      this.swap(idx, parentIdx);
      idx = parentIdx;
    }
  }

  private bubbleDown(idx: number): void {
    const len = this.heap.length;
    while (true) {
      const leftIdx = 2 * idx + 1;
      const rightIdx = 2 * idx + 2;
      let largest = idx;

      if (leftIdx < len && this.compare(this.heap[leftIdx], this.heap[largest]) > 0) {
        largest = leftIdx;
      }
      if (rightIdx < len && this.compare(this.heap[rightIdx], this.heap[largest]) > 0) {
        largest = rightIdx;
      }

      if (largest === idx) break;
      this.swap(idx, largest);
      idx = largest;
    }
  }

  /**
   * 比较两个项（优先级 > sequence）
   * 返回 >0 表示 a 优先级更高
   */
  private compare(a: QueueItem<T>, b: QueueItem<T>): number {
    if (a.priority !== b.priority) return a.priority - b.priority;
    return b.sequence - a.sequence; // 相同优先级，sequence 小的优先（FIFO）
  }

  private swap(i: number, j: number): void {
    [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]];
  }
}
