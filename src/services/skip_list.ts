// Skip List: probabilistic O(log n) search/insert/delete
interface SkipNode<T> {
  key: T;
  next: (SkipNode<T> | null)[];
}

export class SkipList<T> {
  private readonly MAX_LEVEL = 16;
  private readonly P = 0.5;
  private head: SkipNode<T>;
  private level = 0;
  private _size = 0;

  constructor() {
    this.head = { key: null as any, next: new Array(this.MAX_LEVEL).fill(null) };
  }

  private randLevel(): number {
    let l = 1;
    while (Math.random() < this.P && l < this.MAX_LEVEL) l++;
    return l;
  }

  insert(key: T): void {
    const update: (SkipNode<T> | null)[] = new Array(this.MAX_LEVEL).fill(null);
    let cur: SkipNode<T> = this.head;
    for (let i = this.level - 1; i >= 0; i--) {
      while (cur.next[i] && cur.next[i]!.key < key) cur = cur.next[i]!;
      update[i] = cur;
    }
    const lvl = this.randLevel();
    if (lvl > this.level) {
      for (let i = this.level; i < lvl; i++) update[i] = this.head;
      this.level = lvl;
    }
    const node: SkipNode<T> = { key, next: new Array(this.MAX_LEVEL).fill(null) };
    for (let i = 0; i < lvl; i++) {
      node.next[i] = update[i]!.next[i];
      update[i]!.next[i] = node;
    }
    this._size++;
  }

  delete(key: T): void {
    const update: (SkipNode<T> | null)[] = new Array(this.MAX_LEVEL).fill(null);
    let cur = this.head;
    for (let i = this.level - 1; i >= 0; i--) {
      while (cur.next[i] && cur.next[i]!.key < key) cur = cur.next[i]!;
      update[i] = cur;
    }
    const target = cur.next[0];
    if (!target || target.key !== key) return;
    for (let i = 0; i < this.level; i++) {
      if (update[i]!.next[i] !== target) break;
      update[i]!.next[i] = target.next[i];
    }
    while (this.level > 0 && !this.head.next[this.level - 1]) this.level--;
    this._size--;
  }

  search(key: T): boolean {
    let cur = this.head;
    for (let i = this.level - 1; i >= 0; i--)
      while (cur.next[i] && cur.next[i]!.key < key) cur = cur.next[i]!;
    return cur.next[0]?.key === key;
  }

  floor(key: T): T | null {
    let cur = this.head, res: T | null = null;
    for (let i = this.level - 1; i >= 0; i--)
      while (cur.next[i] && cur.next[i]!.key <= key) { cur = cur.next[i]!; res = cur.key; }
    return res;
  }

  ceil(key: T): T | null {
    let cur = this.head;
    for (let i = this.level - 1; i >= 0; i--)
      while (cur.next[i] && cur.next[i]!.key < key) cur = cur.next[i]!;
    return cur.next[0]?.key ?? null;
  }

  toArray(): T[] {
    const arr: T[] = [];
    let cur = this.head.next[0];
    while (cur) { arr.push(cur.key); cur = cur.next[0]; }
    return arr;
  }

  size(): number { return this._size; }
}
