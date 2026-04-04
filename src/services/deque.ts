export class Deque<T> {
  private items: T[] = [];

  pushFront(item: T): void { this.items.unshift(item); }
  pushBack(item: T): void { this.items.push(item); }
  popFront(): T | undefined { return this.items.shift(); }
  popBack(): T | undefined { return this.items.pop(); }
  front(): T | undefined { return this.items[0]; }
  back(): T | undefined { return this.items[this.items.length - 1]; }
  get size(): number { return this.items.length; }
  isEmpty(): boolean { return this.items.length === 0; }
}
