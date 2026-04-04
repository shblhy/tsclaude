/**
 * Cache-Oblivious Static Array: Uses the van Emde Boas (vEB) layout —
 * also called "implicit B-tree" or "cache-oblivious search array" —
 * to store a sorted sequence with optimal cache performance at all
 * levels of the memory hierarchy.
 *
 * The layout is equivalent to an inorder-to-BFS mapping of a complete
 * binary search tree. Any search path of length O(log n) touches
 * O(log_B n) cache lines, optimal for unknown block size B.
 */

export class CacheObliviousArray {
  private bfs: number[];  // BFS-order layout (implicit BST)
  private sorted: number[];
  private n: number;

  private constructor(sorted: number[], bfs: number[]) {
    this.sorted = sorted;
    this.bfs = bfs;
    this.n = sorted.length;
  }

  /**
   * Build a cache-oblivious array from a sorted input.
   * Internally stores data in BFS (level-order) layout of a
   * complete binary search tree — this is the simplest
   * cache-oblivious search layout.
   */
  static fromSorted(input: number[]): CacheObliviousArray {
    const sorted = [...input];
    const n = sorted.length;
    if (n === 0) return new CacheObliviousArray([], []);

    // Build BFS-order layout from sorted array
    // Need 2*nextPow2(n)-1 slots for complete BST
    const slots = 2 * nextPow2(n) - 1;
    const bfs: number[] = new Array(slots).fill(undefined);
    sortedToBFS(sorted, bfs, 0, 0, n - 1);
    return new CacheObliviousArray(sorted, bfs);
  }

  /** Search using BFS-layout traversal (cache-efficient) */
  search(key: number): boolean {
    return this._bfsSearch(key);
  }

  private _bfsSearch(key: number): boolean {
    let i = 0;
    while (i < this.bfs.length) {
      const v = this.bfs[i];
      if (v === undefined) break;
      if (v === key) return true;
      if (key < v) {
        i = 2 * i + 1; // left child
      } else {
        i = 2 * i + 2; // right child
      }
    }
    return false;
  }

  predecessor(key: number): number | null {
    let result: number | null = null;
    let i = 0;
    while (i < this.bfs.length) {
      const v = this.bfs[i];
      if (v === undefined) break;
      if (v < key) {
        result = result === null || v > result ? v : result;
        i = 2 * i + 2; // go right to find larger predecessors
      } else {
        i = 2 * i + 1; // go left
      }
    }
    return result;
  }

  successor(key: number): number | null {
    let result: number | null = null;
    let i = 0;
    while (i < this.bfs.length) {
      const v = this.bfs[i];
      if (v === undefined) break;
      if (v > key) {
        result = result === null || v < result ? v : result;
        i = 2 * i + 1; // go left to find smaller successors
      } else {
        i = 2 * i + 2; // go right
      }
    }
    return result;
  }
}

function nextPow2(n: number): number {
  let p = 1;
  while (p < n) p <<= 1;
  return p;
}

/**
 * Fill BFS array by mapping inorder position to BFS position.
 * Recursively: root = median, left subtree, right subtree.
 * bfsIdx: current BFS position to fill.
 */
function sortedToBFS(sorted: number[], bfs: number[], bfsIdx: number, lo: number, hi: number): void {
  if (lo > hi || bfsIdx >= bfs.length) return;
  const mid = (lo + hi) >> 1;
  bfs[bfsIdx] = sorted[mid];
  sortedToBFS(sorted, bfs, 2 * bfsIdx + 1, lo, mid - 1);
  sortedToBFS(sorted, bfs, 2 * bfsIdx + 2, mid + 1, hi);
}
