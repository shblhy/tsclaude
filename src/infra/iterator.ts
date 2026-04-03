/**
 * 第1层：基础设施层 - Iterator
 *
 * 核心职责：
 * - 迭代器模式
 * - 支持 map/filter 等操作
 */

export class Iterator<T> {
  private index = 0;

  constructor(private items: T[]) {}

  hasNext(): boolean {
    return this.index < this.items.length;
  }

  next(): T | undefined {
    if (!this.hasNext()) return undefined;
    return this.items[this.index++];
  }

  map<R>(fn: (item: T) => R): Iterator<R> {
    return new Iterator(this.items.map(fn));
  }

  filter(fn: (item: T) => boolean): Iterator<T> {
    return new Iterator(this.items.filter(fn));
  }

  toArray(): T[] {
    return [...this.items];
  }
}
