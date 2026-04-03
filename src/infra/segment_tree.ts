export class SegmentTree {
  private tree: number[];
  private n: number;
  private merge: (a: number, b: number) => number;
  private identity: number;

  constructor(arr: number[], merge: (a: number, b: number) => number, identity: number) {
    this.n = arr.length;
    this.merge = merge;
    this.identity = identity;
    this.tree = Array(4 * this.n).fill(identity);
    this.build(arr, 0, 0, this.n - 1);
  }

  private build(arr: number[], node: number, start: number, end: number): void {
    if (start === end) {
      this.tree[node] = arr[start];
      return;
    }

    const mid = Math.floor((start + end) / 2);
    const leftChild = 2 * node + 1;
    const rightChild = 2 * node + 2;

    this.build(arr, leftChild, start, mid);
    this.build(arr, rightChild, mid + 1, end);
    this.tree[node] = this.merge(this.tree[leftChild], this.tree[rightChild]);
  }

  query(left: number, right: number): number {
    return this.queryRange(0, 0, this.n - 1, left, right);
  }

  private queryRange(node: number, start: number, end: number, left: number, right: number): number {
    if (right < start || left > end) {
      return this.identity;
    }

    if (left <= start && end <= right) {
      return this.tree[node];
    }

    const mid = Math.floor((start + end) / 2);
    const leftChild = 2 * node + 1;
    const rightChild = 2 * node + 2;

    const leftResult = this.queryRange(leftChild, start, mid, left, right);
    const rightResult = this.queryRange(rightChild, mid + 1, end, left, right);
    return this.merge(leftResult, rightResult);
  }

  update(index: number, value: number): void {
    this.updateValue(0, 0, this.n - 1, index, value);
  }

  private updateValue(node: number, start: number, end: number, index: number, value: number): void {
    if (start === end) {
      this.tree[node] = value;
      return;
    }

    const mid = Math.floor((start + end) / 2);
    const leftChild = 2 * node + 1;
    const rightChild = 2 * node + 2;

    if (index <= mid) {
      this.updateValue(leftChild, start, mid, index, value);
    } else {
      this.updateValue(rightChild, mid + 1, end, index, value);
    }

    this.tree[node] = this.merge(this.tree[leftChild], this.tree[rightChild]);
  }
}
