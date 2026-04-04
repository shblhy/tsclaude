// Persistent Deque using functional finger tree approach (simplified)
// Implemented as a persistent immutable double-ended queue

interface Node<T> {
  value: T;
}

export class PersistentDeque<T> {
  private readonly front: T[];
  private readonly back: T[];

  private constructor(front: T[], back: T[]) {
    this.front = front;
    this.back = back;
  }

  static empty<T>(): PersistentDeque<T> {
    return new PersistentDeque<T>([], []);
  }

  isEmpty(): boolean {
    return this.front.length === 0 && this.back.length === 0;
  }

  size(): number {
    return this.front.length + this.back.length;
  }

  pushFront(value: T): PersistentDeque<T> {
    return new PersistentDeque<T>([value, ...this.front], this.back);
  }

  pushBack(value: T): PersistentDeque<T> {
    return new PersistentDeque<T>(this.front, [...this.back, value]);
  }

  peekFront(): T {
    if (this.front.length > 0) return this.front[0];
    if (this.back.length > 0) return this.back[0];
    throw new Error('Deque is empty');
  }

  peekBack(): T {
    if (this.back.length > 0) return this.back[this.back.length - 1];
    if (this.front.length > 0) return this.front[this.front.length - 1];
    throw new Error('Deque is empty');
  }

  popFront(): PersistentDeque<T> {
    if (this.isEmpty()) throw new Error('Deque is empty');
    if (this.front.length > 0) {
      return new PersistentDeque<T>(this.front.slice(1), this.back);
    }
    // front is empty, take from back
    const all = this.back;
    const mid = Math.floor(all.length / 2);
    return new PersistentDeque<T>([], all.slice(1));
  }

  popBack(): PersistentDeque<T> {
    if (this.isEmpty()) throw new Error('Deque is empty');
    if (this.back.length > 0) {
      return new PersistentDeque<T>(this.front, this.back.slice(0, -1));
    }
    // back is empty, take from front
    return new PersistentDeque<T>(this.front.slice(0, -1), []);
  }

  toArray(): T[] {
    return [...this.front, ...this.back];
  }
}
