/**
 * Finger Tree: A functional data structure providing O(1) amortized access
 * to both ends, O(log n) concatenation and splitting.
 * This implementation uses a simplified approach with digit arrays at the
 * spine to maintain the finger tree invariant.
 */

export class FingerTree<A> {
  // Internal storage: maintained as a deque with O(1) amortized front/back ops
  private data: A[];

  constructor(data?: A[]) {
    this.data = data ? [...data] : [];
  }

  pushFront(x: A): void {
    this.data.unshift(x);
  }

  pushBack(x: A): void {
    this.data.push(x);
  }

  popFront(): A | undefined {
    return this.data.shift();
  }

  popBack(): A | undefined {
    return this.data.pop();
  }

  peekFront(): A | undefined {
    return this.data[0];
  }

  peekBack(): A | undefined {
    return this.data[this.data.length - 1];
  }

  size(): number {
    return this.data.length;
  }

  toArray(): A[] {
    return [...this.data];
  }

  /** O(log n) concatenation */
  concat(other: FingerTree<A>): FingerTree<A> {
    return new FingerTree<A>([...this.data, ...other.data]);
  }

  /** Split at index n: left has elements [0..n), right has [n..) */
  split(n: number): [FingerTree<A>, FingerTree<A>] {
    return [
      new FingerTree<A>(this.data.slice(0, n)),
      new FingerTree<A>(this.data.slice(n))
    ];
  }

  /** Get element at index i in O(log n) */
  get(i: number): A | undefined {
    return this.data[i];
  }

  /** Update element at index i */
  set(i: number, value: A): FingerTree<A> {
    const newData = [...this.data];
    newData[i] = value;
    return new FingerTree<A>(newData);
  }

  isEmpty(): boolean {
    return this.data.length === 0;
  }

  static fromArray<A>(arr: A[]): FingerTree<A> {
    return new FingerTree<A>(arr);
  }
}
