/**
 * MonotonicDeque - Monotonic Double-Ended Queue
 * Used for O(n) sliding window minimum/maximum queries.
 * Maintains elements in monotonically increasing or decreasing order of value.
 */
type Mode = "min" | "max";

interface Entry {
  index: number;
  value: number;
}

export class MonotonicDeque {
  private deque: Entry[] = [];
  private mode: Mode;

  constructor(mode: Mode) {
    this.mode = mode;
  }

  push(index: number, value: number): void {
    // Remove from back elements that violate the monotonic property
    while (this.deque.length > 0) {
      const back = this.deque[this.deque.length - 1];
      const shouldRemove =
        this.mode === "max" ? back.value <= value : back.value >= value;
      if (shouldRemove) {
        this.deque.pop();
      } else {
        break;
      }
    }
    this.deque.push({ index, value });
  }

  /** Remove elements whose index is before the given minimum index */
  evictBefore(minIndex: number): void {
    while (this.deque.length > 0 && this.deque[0].index < minIndex) {
      this.deque.shift();
    }
  }

  /** Returns the current optimal (max or min) value */
  front(): number | undefined {
    return this.deque.length > 0 ? this.deque[0].value : undefined;
  }

  size(): number {
    return this.deque.length;
  }

  isEmpty(): boolean {
    return this.deque.length === 0;
  }
}
