class SkipNode<T> {
  forward: (SkipNode<T> | null)[] = [];
  constructor(public value: T, public level: number) {
    this.forward = new Array(level + 1).fill(null);
  }
}

export class SkipList<T> {
  private head: SkipNode<T>;
  private maxLevel = 16;
  private level = 0;

  constructor() {
    this.head = new SkipNode<T>(null as any, this.maxLevel);
  }

  private randomLevel(): number {
    let level = 0;
    while (Math.random() < 0.5 && level < this.maxLevel) {
      level++;
    }
    return level;
  }

  insert(value: T): void {
    const update: (SkipNode<T> | null)[] = new Array(this.maxLevel + 1).fill(null);
    let current = this.head;

    for (let i = this.level; i >= 0; i--) {
      while (current.forward[i] && current.forward[i]!.value < value) {
        current = current.forward[i]!;
      }
      update[i] = current;
    }

    current = current.forward[0]!;

    if (current && current.value === value) {
      return;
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
      while (current.forward[i] && current.forward[i]!.value < value) {
        current = current.forward[i]!;
      }
    }

    current = current.forward[0]!;
    return !!(current && current.value === value);
  }

  delete(value: T): void {
    const update: (SkipNode<T> | null)[] = new Array(this.maxLevel + 1).fill(null);
    let current = this.head;

    for (let i = this.level; i >= 0; i--) {
      while (current.forward[i] && current.forward[i]!.value < value) {
        current = current.forward[i]!;
      }
      update[i] = current;
    }

    current = current.forward[0]!;

    if (current && current.value === value) {
      for (let i = 0; i <= this.level; i++) {
        if (update[i]!.forward[i] !== current) break;
        update[i]!.forward[i] = current.forward[i];
      }

      while (this.level > 0 && !this.head.forward[this.level]) {
        this.level--;
      }
    }
  }

  traverse(callback: (value: T) => void): void {
    let current = this.head.forward[0];
    while (current) {
      callback(current.value);
      current = current.forward[0];
    }
  }

  findMin(): T | undefined {
    return this.head.forward[0]?.value;
  }

  findMax(): T | undefined {
    let current = this.head;
    for (let i = this.level; i >= 0; i--) {
      while (current.forward[i]) {
        current = current.forward[i]!;
      }
    }
    return current === this.head ? undefined : current.value;
  }
}
