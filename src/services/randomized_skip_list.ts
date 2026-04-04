// Randomized skip list: probabilistic data structure with O(log n) expected operations

const MAX_LEVEL = 16;
const P = 0.5;

interface SkipNode<K, V> {
  key: K | null; // null for head sentinel
  value: V | undefined;
  forward: Array<SkipNode<K, V> | null>;
}

function makeNode<K, V>(key: K | null, value: V | undefined, level: number): SkipNode<K, V> {
  return { key, value, forward: new Array(level).fill(null) };
}

function randomLevel(): number {
  let level = 1;
  while (Math.random() < P && level < MAX_LEVEL) level++;
  return level;
}

export class RandomizedSkipList<K extends number | string, V = unknown> {
  private head: SkipNode<K, V>;
  private level = 1;
  private _size = 0;

  constructor() {
    this.head = makeNode(null, undefined, MAX_LEVEL);
  }

  get size(): number { return this._size; }

  private findPredecessors(key: K): Array<SkipNode<K, V>> {
    const update: Array<SkipNode<K, V>> = new Array(MAX_LEVEL).fill(null);
    let cur: SkipNode<K, V> = this.head;
    for (let i = this.level - 1; i >= 0; i--) {
      while (cur.forward[i] && cur.forward[i]!.key! < key) {
        cur = cur.forward[i]!;
      }
      update[i] = cur;
    }
    return update;
  }

  set(key: K, value: V): void {
    const update = this.findPredecessors(key);
    let cur = update[0].forward[0];

    if (cur && cur.key === key) {
      cur.value = value;
      return;
    }

    const lvl = randomLevel();
    if (lvl > this.level) {
      for (let i = this.level; i < lvl; i++) update[i] = this.head;
      this.level = lvl;
    }

    const newNode = makeNode(key, value, lvl);
    for (let i = 0; i < lvl; i++) {
      newNode.forward[i] = update[i].forward[i];
      update[i].forward[i] = newNode;
    }
    this._size++;
  }

  get(key: K): V | undefined {
    let cur: SkipNode<K, V> = this.head;
    for (let i = this.level - 1; i >= 0; i--) {
      while (cur.forward[i] && cur.forward[i]!.key! < key) {
        cur = cur.forward[i]!;
      }
    }
    cur = cur.forward[0]!;
    if (cur && cur.key === key) return cur.value;
    return undefined;
  }

  has(key: K): boolean { return this.get(key) !== undefined; }

  delete(key: K): boolean {
    const update = this.findPredecessors(key);
    const cur = update[0].forward[0];
    if (!cur || cur.key !== key) return false;

    for (let i = 0; i < this.level; i++) {
      if (update[i].forward[i] !== cur) break;
      update[i].forward[i] = cur.forward[i];
    }

    while (this.level > 1 && !this.head.forward[this.level - 1]) this.level--;
    this._size--;
    return true;
  }

  /** Get all keys in sorted order */
  keys(): K[] {
    const result: K[] = [];
    let cur = this.head.forward[0];
    while (cur) { result.push(cur.key!); cur = cur.forward[0]; }
    return result;
  }

  /** Range query: all [key, value] pairs with key in [lo, hi] */
  range(lo: K, hi: K): Array<[K, V]> {
    const result: Array<[K, V]> = [];
    let cur: SkipNode<K, V> = this.head;
    for (let i = this.level - 1; i >= 0; i--) {
      while (cur.forward[i] && cur.forward[i]!.key! < lo) cur = cur.forward[i]!;
    }
    cur = cur.forward[0]!;
    while (cur && cur.key! <= hi) {
      result.push([cur.key!, cur.value!]);
      cur = cur.forward[0]!;
    }
    return result;
  }
}
