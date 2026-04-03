class SkipNode<T> {
  value: T;
  forward: (SkipNode<T> | null)[];

  constructor(value: T, level: number) {
    this.value = value;
    this.forward = Array(level + 1).fill(null);
  }
}

export class SkipList<T> {
  private head: SkipNode<T>;
  private maxLevel = 16;
  private level = 0;
  private compare: (a: T, b: T) => number;

  constructor(comparator?: (a: T, b: T) => number) {
    this.head = new SkipNode<T>(null as any, this.maxLevel);
    this.compare = comparator || ((a: any, b: any) => a - b);
  }

  private randomLevel(): number {
    let level = 0;
    while (Math.random() < 0.5 && level < this.maxLevel) {
      level++;
    }
    return level;
  }

  insert(value: T): void {
    const update: (SkipNode<T> | null)[] = Array(this.maxLevel + 1).fill(null);
    let current = this.head;

    for (let i = this.level; i >= 0; i--) {
      while (current.forward[i] && this.compare(current.forward[i]!.value, value) < 0) {
        current = current.forward[i]!;
      }
      update[i] = current;
    }

    const newLevel = this.randomLevel();
    if (newLevel > this.level) {
      for (let i = this.level + 1; i <= newLevel; i++) {
        update[i] = this.head;
      }
      this.level = newLevel;
    }

    const newNode = new SkipNode(value, newLevel);
    for (let i = 0; i <= newLevel; i++) {
      newNode.forward[i] = update[i]!.forward[i];
      update[i]!.forward[i] = newNode;
    }
  }

  search(value: T): boolean {
    let current = this.head;
    for (let i = this.level; i >= 0; i--) {
      while (current.forward[i] && this.compare(current.forward[i]!.value, value) < 0) {
        current = current.forward[i]!;
      }
    }
    current = current.forward[0]!;
    return current !== null && this.compare(current.value, value) === 0;
  }

  delete(value: T): boolean {
    const update: (SkipNode<T> | null)[] = Array(this.maxLevel + 1).fill(null);
    let current = this.head;

    for (let i = this.level; i >= 0; i--) {
      while (current.forward[i] && this.compare(current.forward[i]!.value, value) < 0) {
        current = current.forward[i]!;
      }
      update[i] = current;
    }

    current = current.forward[0]!;
    if (!current || this.compare(current.value, value) !== 0) {
      return false;
    }

    for (let i = 0; i <= this.level; i++) {
      if (update[i]!.forward[i] !== current) break;
      update[i]!.forward[i] = current.forward[i];
    }

    while (this.level > 0 && !this.head.forward[this.level]) {
      this.level--;
    }

    return true;
  }

  toArray(): T[] {
    const result: T[] = [];
    let current = this.head.forward[0];
    while (current) {
      result.push(current.value);
      current = current.forward[0];
    }
    return result;
  }
}
