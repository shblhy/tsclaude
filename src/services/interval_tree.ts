/**
 * IntervalTree - 区间树
 *
 * 支持区间插入和点/范围查询的数据结构。
 */
interface Interval<T> {
  start: number;
  end: number;
  value: T;
  maxEnd: number;
  left: Interval<T> | null;
  right: Interval<T> | null;
}

export class IntervalTree<T> {
  private root: Interval<T> | null = null;
  private count = 0;

  insert(start: number, end: number, value: T): void {
    this.root = this.insertNode(this.root, start, end, value);
    this.count++;
  }

  queryPoint(point: number): T[] {
    const results: T[] = [];
    this.searchPoint(this.root, point, results);
    return results;
  }

  queryRange(start: number, end: number): T[] {
    const results: T[] = [];
    this.searchRange(this.root, start, end, results);
    return results;
  }

  size(): number {
    return this.count;
  }

  private insertNode(node: Interval<T> | null, start: number, end: number, value: T): Interval<T> {
    if (!node) {
      return { start, end, value, maxEnd: end, left: null, right: null };
    }
    if (start < node.start) {
      node.left = this.insertNode(node.left, start, end, value);
    } else {
      node.right = this.insertNode(node.right, start, end, value);
    }
    node.maxEnd = Math.max(node.maxEnd, end);
    return node;
  }

  private searchPoint(node: Interval<T> | null, point: number, results: T[]): void {
    if (!node || node.maxEnd < point) return;
    if (node.start <= point && point <= node.end) {
      results.push(node.value);
    }
    this.searchPoint(node.left, point, results);
    this.searchPoint(node.right, point, results);
  }

  private searchRange(node: Interval<T> | null, start: number, end: number, results: T[]): void {
    if (!node || node.maxEnd < start) return;
    if (node.start <= end && start <= node.end) {
      results.push(node.value);
    }
    this.searchRange(node.left, start, end, results);
    this.searchRange(node.right, start, end, results);
  }
}
