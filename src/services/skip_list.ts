/**
 * SkipList - 跳表
 *
 * 有序的概率数据结构，支持 O(log n) 期望的查找、插入、删除。
 * 比 BST 更简单实现，常用于内存中有序数据集。
 */

const MAX_LEVEL = 16;
const PROBABILITY = 0.5;

interface SkipNode<T> {
  key: number;
  value: T;
  forward: Array<SkipNode<T> | null>;
}

export class SkipList<T = number> {
  private header: SkipNode<T>;
  private level: number = 0;
  private _size: number = 0;

  constructor() {
    this.header = {
      key: -Infinity,
      value: null as unknown as T,
      forward: new Array(MAX_LEVEL).fill(null),
    };
  }

  /** 插入键值对 */
  insert(key: number, value: T): void {
    const update: Array<SkipNode<T>> = new Array(MAX_LEVEL).fill(this.header);
    let current = this.header;

    for (let i = this.level - 1; i >= 0; i--) {
      while (current.forward[i] !== null && current.forward[i]!.key < key) {
        current = current.forward[i]!;
      }
      update[i] = current;
    }

    current = current.forward[0] ?? this.header;

    // 若 key 已存在，更新值
    if (current !== this.header && current.key === key) {
      current.value = value;
      return;
    }

    const newLevel = this.randomLevel();
    if (newLevel > this.level) {
      for (let i = this.level; i < newLevel; i++) update[i] = this.header;
      this.level = newLevel;
    }

    const node: SkipNode<T> = { key, value, forward: new Array(MAX_LEVEL).fill(null) };
    for (let i = 0; i < newLevel; i++) {
      node.forward[i] = update[i].forward[i];
      update[i].forward[i] = node;
    }
    this._size++;
  }

  /** 查找键，返回对应值 */
  search(key: number): T | undefined {
    let current = this.header;
    for (let i = this.level - 1; i >= 0; i--) {
      while (current.forward[i] !== null && current.forward[i]!.key < key) {
        current = current.forward[i]!;
      }
    }
    current = current.forward[0]!;
    if (current && current.key === key) return current.value;
    return undefined;
  }

  /** 删除键 */
  delete(key: number): boolean {
    const update: Array<SkipNode<T>> = new Array(MAX_LEVEL).fill(this.header);
    let current = this.header;

    for (let i = this.level - 1; i >= 0; i--) {
      while (current.forward[i] !== null && current.forward[i]!.key < key) {
        current = current.forward[i]!;
      }
      update[i] = current;
    }

    current = current.forward[0]!;
    if (!current || current.key !== key) return false;

    for (let i = 0; i < this.level; i++) {
      if (update[i].forward[i] !== current) break;
      update[i].forward[i] = current.forward[i];
    }

    while (this.level > 0 && this.header.forward[this.level - 1] === null) {
      this.level--;
    }
    this._size--;
    return true;
  }

  /** 获取有序的所有键 */
  keys(): number[] {
    const result: number[] = [];
    let current = this.header.forward[0];
    while (current) {
      result.push(current.key);
      current = current.forward[0];
    }
    return result;
  }

  get size(): number { return this._size; }

  private randomLevel(): number {
    let level = 1;
    while (Math.random() < PROBABILITY && level < MAX_LEVEL) level++;
    return level;
  }
}
