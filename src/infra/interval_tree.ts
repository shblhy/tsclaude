export interface Interval<T> {
  low: number;
  high: number;
  data: T;
}

class IntervalNode<T> {
  interval: Interval<T>;
  max: number;
  left: IntervalNode<T> | null = null;
  right: IntervalNode<T> | null = null;

  constructor(interval: Interval<T>) {
    this.interval = interval;
    this.max = interval.high;
  }
}

export class IntervalTree<T> {
  private root: IntervalNode<T> | null = null;

  insert(low: number, high: number, data: T): void {
    const interval = { low, high, data };
    this.root = this.insertNode(this.root, interval);
  }

  private insertNode(node: IntervalNode<T> | null, interval: Interval<T>): IntervalNode<T> {
    if (!node) return new IntervalNode(interval);

    if (interval.low < node.interval.low) {
      node.left = this.insertNode(node.left, interval);
    } else {
      node.right = this.insertNode(node.right, interval);
    }

    node.max = Math.max(node.max, interval.high);
    return node;
  }

  search(low: number, high: number): Interval<T>[] {
    const results: Interval<T>[] = [];
    this.searchNode(this.root, low, high, results);
    return results;
  }

  private searchNode(node: IntervalNode<T> | null, low: number, high: number, results: Interval<T>[]): void {
    if (!node) return;

    if (this.overlaps(node.interval, low, high)) {
      results.push(node.interval);
    }

    if (node.left && node.left.max >= low) {
      this.searchNode(node.left, low, high, results);
    }

    this.searchNode(node.right, low, high, results);
  }

  searchPoint(point: number): Interval<T>[] {
    return this.search(point, point);
  }

  private overlaps(interval: Interval<T>, low: number, high: number): boolean {
    return interval.low <= high && interval.high >= low;
  }
}
