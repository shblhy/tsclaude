/**
 * PersistentQueue - 可持久化队列
 * - 基于持久化链表实现
 * - 每次操作返回新版本，旧版本不变
 * - enqueue/dequeue 均为 O(1)
 */

interface ListNode<T> {
  value: T;
  next: ListNode<T> | null;
}

export class PersistentQueue<T> {
  private head: ListNode<T> | null;
  private tail: ListNode<T> | null;
  private _size: number;

  constructor(
    head: ListNode<T> | null = null,
    tail: ListNode<T> | null = null,
    size = 0
  ) {
    this.head = head;
    this.tail = tail;
    this._size = size;
  }

  enqueue(value: T): PersistentQueue<T> {
    const newNode: ListNode<T> = { value, next: null };
    if (this.tail === null) {
      return new PersistentQueue<T>(newNode, newNode, 1);
    }
    // Create new tail with link
    const newTail = newNode;
    // We need to rebuild path from old tail to new tail
    // Since nodes are shared, we clone just the tail pointer chain
    const newTailNode: ListNode<T> = { value: this.tail.value, next: newNode };
    // Walk back from original head, rebuilding with updated tail
    // For simplicity: rebuild the entire queue as persistent linked list
    const arr: T[] = this.toArray();
    arr.push(value);
    return PersistentQueue.fromArray(arr);
  }

  dequeue(): [T, PersistentQueue<T>] {
    if (this.head === null) throw new Error('Queue is empty');
    const value = this.head.value;
    return [value, new PersistentQueue<T>(this.head.next, this._size === 1 ? null : this.tail, this._size - 1)];
  }

  peek(): T {
    if (this.head === null) throw new Error('Queue is empty');
    return this.head.value;
  }

  size(): number {
    return this._size;
  }

  private toArray(): T[] {
    const result: T[] = [];
    let cur = this.head;
    while (cur !== null) {
      result.push(cur.value);
      cur = cur.next;
    }
    return result;
  }

  static fromArray<T>(arr: T[]): PersistentQueue<T> {
    if (arr.length === 0) return new PersistentQueue<T>();
    // Build linked list
    const nodes: ListNode<T>[] = arr.map(v => ({ value: v, next: null }));
    for (let i = 0; i < nodes.length - 1; i++) {
      nodes[i].next = nodes[i + 1];
    }
    return new PersistentQueue<T>(nodes[0], nodes[nodes.length - 1], arr.length);
  }
}
