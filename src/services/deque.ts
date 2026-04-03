/**
 * Deque - 双端队列（Double-Ended Queue）
 *
 * 支持两端高效插入/删除的队列结构。
 * 结合了栈和队列的特性，适用于滑动窗口、浏览器历史等场景。
 */

export class Deque<T> {
  private items: T[] = [];

  /** 从队头插入 */
  pushFront(item: T): void {
    this.items.unshift(item);
  }

  /** 从队尾插入 */
  pushBack(item: T): void {
    this.items.push(item);
  }

  /** 从队头弹出 */
  popFront(): T | undefined {
    return this.items.shift();
  }

  /** 从队尾弹出 */
  popBack(): T | undefined {
    return this.items.pop();
  }

  /** 查看队头 */
  peekFront(): T | undefined {
    return this.items[0];
  }

  /** 查看队尾 */
  peekBack(): T | undefined {
    return this.items[this.items.length - 1];
  }

  /** 获取队列大小 */
  get size(): number {
    return this.items.length;
  }

  /** 是否为空 */
  isEmpty(): boolean {
    return this.items.length === 0;
  }

  /** 清空 */
  clear(): void {
    this.items = [];
  }

  /** 转为数组（从前到后） */
  toArray(): T[] {
    return [...this.items];
  }

  /** 按索引访问（0=队头） */
  at(index: number): T | undefined {
    if (index < 0) return this.items[this.items.length + index];
    return this.items[index];
  }
}
