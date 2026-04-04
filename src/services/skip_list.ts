interface SkipNode<T> {
  value: T;
  next: (SkipNode<T> | null)[];
}

export class SkipList<T> {
  private head: SkipNode<T>;
  private maxLevel: number;
  private compare: (a: T, b: T) => number;

  constructor(maxLevel = 16, compare?: (a: T, b: T) => number) {
    this.maxLevel = maxLevel;
    this.compare = compare || ((a, b) => a < b ? -1 : a > b ? 1 : 0);
    this.head = { value: null as any, next: new Array(maxLevel).fill(null) };
  }

  private randomLevel(): number {
    let level = 1;
    while (Math.random() < 0.5 && level < this.maxLevel) level++;
    return level;
  }

  insert(value: T): void {
    const update: (SkipNode<T> | null)[] = new Array(this.maxLevel).fill(null);
    let current = this.head;
    for (let i = this.maxLevel - 1; i >= 0; i--) {
      while (current.next[i] && this.compare(current.next[i]!.value, value) < 0) current = current.next[i]!;
      update[i] = current;
    }
    const level = this.randomLevel();
    const node: SkipNode<T> = { value, next: new Array(level).fill(null) };
    for (let i = 0; i < level; i++) {
      node.next[i] = update[i] ? update[i]!.next[i] : null;
      if (update[i]) update[i]!.next[i] = node;
    }
  }

  search(value: T): boolean {
    let current = this.head;
    for (let i = this.maxLevel - 1; i >= 0; i--) {
      while (current.next[i] && this.compare(current.next[i]!.value, value) < 0) current = current.next[i]!;
    }
    return current.next[0] !== null && this.compare(current.next[0].value, value) === 0;
  }

  delete(value: T): void {
    const update: (SkipNode<T> | null)[] = new Array(this.maxLevel).fill(null);
    let current = this.head;
    for (let i = this.maxLevel - 1; i >= 0; i--) {
      while (current.next[i] && this.compare(current.next[i]!.value, value) < 0) current = current.next[i]!;
      update[i] = current;
    }
    const target = current.next[0];
    if (target && this.compare(target.value, value) === 0) {
      for (let i = 0; i < this.maxLevel; i++) {
        if (update[i] && update[i]!.next[i] === target) update[i]!.next[i] = target.next[i];
      }
    }
  }

  toArray(): T[] {
    const result: T[] = [];
    let current = this.head.next[0];
    while (current) { result.push(current.value); current = current.next[0]; }
    return result;
  }
}
