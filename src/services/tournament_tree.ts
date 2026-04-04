/**
 * Tournament Tree (Winner Tree)
 * A complete binary tree where each internal node stores the winner (minimum)
 * of its two children. Supports O(log n) updates and O(1) winner queries.
 * Useful for merge-sort style k-way merge and scheduling algorithms.
 */

export class TournamentTree {
  private n: number; // number of leaf nodes (next power of 2)
  private size: number; // original array size
  private tree: number[]; // stores values, leaves start at index n
  private indices: number[]; // stores original indices for tie-breaking

  constructor(arr: number[]) {
    this.size = arr.length;
    // Round up to next power of 2
    this.n = 1;
    while (this.n < arr.length) this.n <<= 1;

    // Initialize tree with Infinity for padding
    this.tree = new Array(2 * this.n).fill(Infinity);
    this.indices = new Array(2 * this.n).fill(-1);

    // Fill leaves
    for (let i = 0; i < arr.length; i++) {
      this.tree[this.n + i] = arr[i];
      this.indices[this.n + i] = i;
    }

    // Build internal nodes bottom-up
    for (let i = this.n - 1; i >= 1; i--) {
      this.pullUp(i);
    }
  }

  private pullUp(i: number): void {
    const l = 2 * i;
    const r = 2 * i + 1;
    if (this.tree[l] <= this.tree[r]) {
      this.tree[i] = this.tree[l];
      this.indices[i] = this.indices[l];
    } else {
      this.tree[i] = this.tree[r];
      this.indices[i] = this.indices[r];
    }
  }

  /**
   * Update the value at original index pos.
   */
  update(pos: number, val: number): void {
    let i = this.n + pos;
    this.tree[i] = val;
    this.indices[i] = pos;
    i >>= 1;
    while (i >= 1) {
      this.pullUp(i);
      i >>= 1;
    }
  }

  /**
   * Get the minimum value (tournament winner).
   */
  getWinner(): number {
    return this.tree[1];
  }

  /**
   * Get the original index of the minimum value.
   */
  getWinnerIndex(): number {
    return this.indices[1];
  }

  /**
   * Get the value at a specific original index.
   */
  getValue(pos: number): number {
    return this.tree[this.n + pos];
  }
}
