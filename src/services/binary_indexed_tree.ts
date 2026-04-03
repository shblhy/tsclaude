/**
 * BinaryIndexedTree - 二叉索引树（Fenwick Tree）
 *
 * 支持 O(log n) 前缀和查询和单点更新。
 * 比线段树更简单，常用于统计前缀和、逆序对等问题。
 */

export class BinaryIndexedTree {
  private tree: number[];
  private readonly n: number;

  constructor(n: number) {
    this.n = n;
    this.tree = new Array(n + 1).fill(0);
  }

  /** 静态构建（从数组初始化） */
  static fromArray(arr: number[]): BinaryIndexedTree {
    const bit = new BinaryIndexedTree(arr.length);
    for (let i = 0; i < arr.length; i++) {
      bit.update(i + 1, arr[i]);
    }
    return bit;
  }

  /**
   * 单点更新：位置 i（1-based）增加 delta
   */
  update(i: number, delta: number): void {
    for (; i <= this.n; i += i & (-i)) {
      this.tree[i] += delta;
    }
  }

  /**
   * 前缀和查询：[1, i] 的总和
   */
  query(i: number): number {
    let sum = 0;
    for (; i > 0; i -= i & (-i)) {
      sum += this.tree[i];
    }
    return sum;
  }

  /**
   * 区间和查询：[l, r]（1-based）
   */
  rangeQuery(l: number, r: number): number {
    if (l > r) return 0;
    return this.query(r) - this.query(l - 1);
  }

  /**
   * 单点设置（先查询当前值再更新差值）
   */
  set(i: number, value: number): void {
    const current = this.rangeQuery(i, i);
    this.update(i, value - current);
  }

  /** 获取数组大小 */
  get size(): number {
    return this.n;
  }
}
