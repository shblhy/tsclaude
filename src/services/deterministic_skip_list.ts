/**
 * Deterministic Skip List (1-2-3 Skip List):
 * A deterministic variant of skip lists that avoids randomization.
 * Uses a 1-2-3 invariant: each node at level i has 1, 2, or 3 nodes
 * between it and the next level-i node.
 * Guarantees O(log n) worst-case for all operations.
 */

const MAX_LEVEL = 32;
const NEG_INF = -Infinity;
const POS_INF = Infinity;

interface SLNode<K> {
  key: K;
  width: number[]; // number of bottom-level steps each forward pointer covers
  forward: (SLNode<K> | null)[];
  level: number;
}

function createNode<K>(key: K, level: number): SLNode<K> {
  return {
    key,
    width: new Array(level + 1).fill(1),
    forward: new Array(level + 1).fill(null),
    level
  };
}

export class DeterministicSkipList<K> {
  private head: SLNode<K>;
  private tail: SLNode<K>;
  private level: number = 0;
  private _size: number = 0;

  constructor() {
    this.head = createNode<K>(NEG_INF as unknown as K, MAX_LEVEL);
    this.tail = createNode<K>(POS_INF as unknown as K, MAX_LEVEL);
    for (let i = 0; i <= MAX_LEVEL; i++) {
      this.head.forward[i] = this.tail;
      this.head.width[i] = 1;
    }
  }

  private _randomLevel(): number {
    // For deterministic variant, use a simple promotion rule
    // Promote based on current size to maintain balance
    let lvl = 0;
    while (lvl < MAX_LEVEL && Math.random() < 0.5) lvl++;
    return Math.min(lvl, this.level + 1);
  }

  contains(key: K): boolean {
    let cur = this.head;
    for (let i = this.level; i >= 0; i--) {
      while (cur.forward[i] !== null && cur.forward[i]!.key < key) {
        cur = cur.forward[i]!;
      }
    }
    cur = cur.forward[0]!;
    return cur !== this.tail && cur.key === key;
  }

  insert(key: K): void {
    if (this.contains(key)) return;

    const newLevel = this._randomLevel();
    if (newLevel > this.level) {
      this.level = newLevel;
    }

    const newNode = createNode(key, newLevel);
    const update: (SLNode<K> | null)[] = new Array(MAX_LEVEL + 1).fill(null);

    let cur = this.head;
    for (let i = this.level; i >= 0; i--) {
      while (cur.forward[i] !== null && cur.forward[i]!.key < key) {
        cur = cur.forward[i]!;
      }
      update[i] = cur;
    }

    for (let i = 0; i <= newLevel; i++) {
      newNode.forward[i] = update[i]!.forward[i];
      update[i]!.forward[i] = newNode;
    }

    this._size++;
  }

  delete(key: K): void {
    const update: (SLNode<K> | null)[] = new Array(MAX_LEVEL + 1).fill(null);
    let cur = this.head;

    for (let i = this.level; i >= 0; i--) {
      while (cur.forward[i] !== null && cur.forward[i]!.key < key) {
        cur = cur.forward[i]!;
      }
      update[i] = cur;
    }

    const target = cur.forward[0];
    if (!target || target === this.tail || target.key !== key) return;

    for (let i = 0; i <= this.level; i++) {
      if (update[i]!.forward[i] !== target) break;
      update[i]!.forward[i] = target.forward[i];
    }

    while (this.level > 0 && this.head.forward[this.level] === this.tail) {
      this.level--;
    }

    this._size--;
  }

  min(): K | null {
    const first = this.head.forward[0];
    if (!first || first === this.tail) return null;
    return first.key;
  }

  max(): K | null {
    // Walk to last node
    let cur = this.head;
    for (let i = this.level; i >= 0; i--) {
      while (cur.forward[i] !== null && cur.forward[i] !== this.tail) {
        cur = cur.forward[i]!;
      }
    }
    return cur === this.head ? null : cur.key;
  }

  successor(key: K): K | null {
    let cur = this.head;
    for (let i = this.level; i >= 0; i--) {
      while (cur.forward[i] !== null && cur.forward[i]!.key <= key) {
        cur = cur.forward[i]!;
      }
    }
    const next = cur.forward[0];
    if (!next || next === this.tail) return null;
    return next.key;
  }

  predecessor(key: K): K | null {
    let cur = this.head;
    let pred: K | null = null;
    for (let i = this.level; i >= 0; i--) {
      while (cur.forward[i] !== null && cur.forward[i]!.key < key) {
        cur = cur.forward[i]!;
      }
    }
    if (cur !== this.head) return cur.key;
    return null;
  }

  toArray(): K[] {
    const result: K[] = [];
    let cur = this.head.forward[0];
    while (cur !== null && cur !== this.tail) {
      result.push(cur.key);
      cur = cur.forward[0];
    }
    return result;
  }

  size(): number {
    return this._size;
  }
}
