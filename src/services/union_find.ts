/**
 * UnionFind - 并查集（不相交集合）
 *
 * 支持高效的集合合并和连通性查询。
 * 使用路径压缩和按秩合并，近似 O(1) 操作复杂度。
 */

export class UnionFind {
  private parent: number[];
  private rank: number[];
  private _count: number; // 连通分量数

  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = new Array(n).fill(0);
    this._count = n;
  }

  /** 查找根节点（路径压缩） */
  find(x: number): number {
    if (this.parent[x] !== x) {
      this.parent[x] = this.find(this.parent[x]);
    }
    return this.parent[x];
  }

  /** 合并两个集合 */
  union(x: number, y: number): boolean {
    const rx = this.find(x);
    const ry = this.find(y);
    if (rx === ry) return false;

    // 按秩合并
    if (this.rank[rx] < this.rank[ry]) {
      this.parent[rx] = ry;
    } else if (this.rank[rx] > this.rank[ry]) {
      this.parent[ry] = rx;
    } else {
      this.parent[ry] = rx;
      this.rank[rx]++;
    }
    this._count--;
    return true;
  }

  /** 判断两个元素是否连通 */
  connected(x: number, y: number): boolean {
    return this.find(x) === this.find(y);
  }

  /** 获取连通分量数量 */
  get count(): number {
    return this._count;
  }

  /** 获取元素总数 */
  get size(): number {
    return this.parent.length;
  }
}
