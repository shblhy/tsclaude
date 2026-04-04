interface StackNode<T> {
  value: T;
  next: StackNode<T> | null;
}

export class PersistentStack<T> {
  private head: StackNode<T> | null;
  private _size: number;

  constructor(head: StackNode<T> | null = null, size: number = 0) {
    this.head = head;
    this._size = size;
  }

  push(value: T): PersistentStack<T> {
    return new PersistentStack<T>({ value, next: this.head }, this._size + 1);
  }

  pop(): PersistentStack<T> {
    if (!this.head) throw new Error("Cannot pop empty stack");
    return new PersistentStack<T>(this.head.next, this._size - 1);
  }

  peek(): T | undefined {
    return this.head?.value;
  }

  isEmpty(): boolean {
    return this.head === null;
  }

  size(): number {
    return this._size;
  }

  toArray(): T[] {
    const result: T[] = [];
    let cur = this.head;
    while (cur) {
      result.push(cur.value);
      cur = cur.next;
    }
    return result;
  }
}
