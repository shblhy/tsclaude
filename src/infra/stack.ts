/**
 * 第1层：基础设施层 - Stack
 *
 * 核心职责：
 * - 后进先出（LIFO）数据结构
 * - 支持 push/pop/peek 操作
 */

export class Stack<T> {
  private items: T[] = [];

  push(item: T): void {
    this.items.push(item);
  }

  pop(): T | undefined {
    return this.items.pop();
  }

  peek(): T | undefined {
    return this.items[this.items.length - 1];
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }

  size(): number {
    return this.items.length;
  }

  clear(): void {
    this.items = [];
  }
}
