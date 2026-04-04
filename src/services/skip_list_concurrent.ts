/** Lock-free-style concurrent skip list (single-threaded JS, but API mirrors concurrent semantics) */

const MAX_LEVEL = 16;
const P = 0.5;

interface SkipNode<T> {
  key: T | null;
  next: Array<SkipNode<T> | null>;
}

export class ConcurrentSkipList<T> {
  private head: SkipNode<T>;
  private level: number = 1;
  private readonly compare: (a: T, b: T) => number;

  constructor(compare?: (a: T, b: T) => number) {
    this.compare = compare ?? ((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    this.head = { key: null, next: new Array(MAX_LEVEL).fill(null) };
  }

  private randomLevel(): number {
    let lvl = 1;
    while (Math.random() < P && lvl < MAX_LEVEL) lvl++;
    return lvl;
  }

  private findUpdate(key: T): Array<SkipNode<T>> {
    const update: Array<SkipNode<T>> = new Array(MAX_LEVEL).fill(this.head);
    let curr = this.head;
    for (let i = this.level - 1; i >= 0; i--) {
      while (curr.next[i] !== null && this.compare(curr.next[i]!.key as T, key) < 0) {
        curr = curr.next[i]!;
      }
      update[i] = curr;
    }
    return update;
  }

  insert(key: T): void {
    const update = this.findUpdate(key);
    const curr = update[0].next[0];
    if (curr !== null && this.compare(curr.key as T, key) === 0) return; // duplicate
    const newLevel = this.randomLevel();
    if (newLevel > this.level) {
      for (let i = this.level; i < newLevel; i++) update[i] = this.head;
      this.level = newLevel;
    }
    const node: SkipNode<T> = { key, next: new Array(MAX_LEVEL).fill(null) };
    for (let i = 0; i < newLevel; i++) {
      node.next[i] = update[i].next[i];
      update[i].next[i] = node;
    }
  }

  search(key: T): boolean {
    let curr = this.head;
    for (let i = this.level - 1; i >= 0; i--) {
      while (curr.next[i] !== null && this.compare(curr.next[i]!.key as T, key) < 0) {
        curr = curr.next[i]!;
      }
    }
    curr = curr.next[0]!;
    return curr !== null && this.compare(curr.key as T, key) === 0;
  }

  delete(key: T): void {
    const update = this.findUpdate(key);
    const curr = update[0].next[0];
    if (curr === null || this.compare(curr.key as T, key) !== 0) return;
    for (let i = 0; i < this.level; i++) {
      if (update[i].next[i] !== curr) break;
      update[i].next[i] = curr.next[i];
    }
    while (this.level > 1 && this.head.next[this.level - 1] === null) this.level--;
  }

  toArray(): T[] {
    const result: T[] = [];
    let curr = this.head.next[0];
    while (curr !== null) {
      result.push(curr.key as T);
      curr = curr.next[0];
    }
    return result;
  }

  range(lo: T, hi: T): T[] {
    const result: T[] = [];
    let curr = this.head;
    for (let i = this.level - 1; i >= 0; i--) {
      while (curr.next[i] !== null && this.compare(curr.next[i]!.key as T, lo) < 0) {
        curr = curr.next[i]!;
      }
    }
    curr = curr.next[0]!;
    while (curr !== null && this.compare(curr.key as T, hi) <= 0) {
      result.push(curr.key as T);
      curr = curr.next[0]!;
    }
    return result;
  }
}
