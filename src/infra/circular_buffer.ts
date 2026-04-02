/**
 * 第1层：基础设施层 - CircularBuffer 环形缓冲区
 *
 * 对应 Claude Code 的 CircularBuffer.ts
 *
 * 核心职责：
 * - 固定大小的环形缓冲区
 * - 缓冲区满时自动淘汰最旧元素
 * - 用于维护滚动数据窗口（如最近 N 条日志、流速采样等）
 */

export class CircularBuffer<T> {
  private buffer: T[];
  private head = 0;
  private size = 0;

  constructor(private capacity: number) {
    this.buffer = new Array(capacity);
  }

  /** 添加一个元素，缓冲区满时淘汰最旧的 */
  add(item: T): void {
    this.buffer[this.head] = item;
    this.head = (this.head + 1) % this.capacity;
    if (this.size < this.capacity) {
      this.size++;
    }
  }

  /** 批量添加 */
  addAll(items: T[]): void {
    for (const item of items) {
      this.add(item);
    }
  }

  /** 获取最近 N 个元素（不足则返回全部） */
  getRecent(count: number): T[] {
    const result: T[] = [];
    const start = this.size < this.capacity ? 0 : this.head;
    const available = Math.min(count, this.size);

    for (let i = 0; i < available; i++) {
      const index = (start + this.size - available + i) % this.capacity;
      result.push(this.buffer[index]!);
    }

    return result;
  }

  /** 按从旧到新顺序返回所有元素 */
  toArray(): T[] {
    if (this.size === 0) return [];

    const result: T[] = [];
    const start = this.size < this.capacity ? 0 : this.head;

    for (let i = 0; i < this.size; i++) {
      const index = (start + i) % this.capacity;
      result.push(this.buffer[index]!);
    }

    return result;
  }

  /** 清空缓冲区 */
  clear(): void {
    this.buffer = new Array(this.capacity);
    this.head = 0;
    this.size = 0;
  }

  /** 当前元素数量 */
  length(): number {
    return this.size;
  }
}
