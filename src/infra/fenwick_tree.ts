export class FenwickTree {
  private tree: number[];
  private n: number;

  constructor(arr: number[]) {
    this.n = arr.length;
    this.tree = Array(this.n + 1).fill(0);
    for (let i = 0; i < this.n; i++) {
      this.update(i, arr[i]);
    }
  }

  update(index: number, value: number): void {
    const delta = value - this.get(index);
    index++;
    while (index <= this.n) {
      this.tree[index] += delta;
      index += index & -index;
    }
  }

  private get(index: number): number {
    return this.rangeQuery(index, index);
  }

  query(index: number): number {
    index++;
    let sum = 0;
    while (index > 0) {
      sum += this.tree[index];
      index -= index & -index;
    }
    return sum;
  }

  rangeQuery(left: number, right: number): number {
    if (left === 0) return this.query(right);
    return this.query(right) - this.query(left - 1);
  }
}
