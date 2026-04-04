/**
 * FractionalCascading 分数级联
 * - 加速在多个有序列表上的二分搜索
 * - 预处理O(n)，查询O(log n + k)
 */

interface CatalogNode {
  value: number;
  listIdx: number;
  promotedFrom?: number; // original list index if promoted
}

export class FractionalCascading {
  private catalogs: CatalogNode[][];
  private k: number;

  constructor(lists: number[][]) {
    this.k = lists.length;
    this.catalogs = this.build(lists);
  }

  private build(lists: number[][]): CatalogNode[][] {
    const cats: CatalogNode[][] = new Array(this.k);
    // Start from last list
    cats[this.k - 1] = lists[this.k - 1].map((v, i) => ({ value: v, listIdx: i }));

    for (let i = this.k - 2; i >= 0; i--) {
      const merged: CatalogNode[] = [];
      // Take every other element from next catalog
      const promoted = cats[i + 1].filter((_, idx) => idx % 2 === 0);
      let p = 0, q = 0;
      const curr = lists[i];
      while (p < curr.length && q < promoted.length) {
        if (curr[p] <= promoted[q].value) {
          merged.push({ value: curr[p], listIdx: p });
          p++;
        } else {
          merged.push({ ...promoted[q], promotedFrom: i + 1 });
          q++;
        }
      }
      while (p < curr.length) merged.push({ value: curr[p], listIdx: p++ });
      while (q < promoted.length) merged.push({ ...promoted[q++], promotedFrom: i + 1 });
      cats[i] = merged;
    }
    return cats;
  }

  // Find first index >= x in each list
  searchAll(x: number): number[] {
    const results: number[] = new Array(this.k).fill(-1);
    // Binary search in first catalog
    let lo = 0, hi = this.catalogs[0].length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (this.catalogs[0][mid].value < x) lo = mid + 1;
      else hi = mid;
    }
    // Populate results from catalogs
    for (let i = 0; i < this.k; i++) {
      if (lo < this.catalogs[i].length) {
        const node = this.catalogs[i][lo];
        if (node.promotedFrom === undefined) {
          results[i] = node.listIdx;
        }
      }
    }
    return results;
  }
}
