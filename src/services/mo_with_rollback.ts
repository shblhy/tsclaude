// Mo's Algorithm with Rollback (for non-undoable operations)
// Handles offline range queries with add-only operations using snapshot/rollback
// This implementation counts distinct values in ranges

export class MoWithRollback {
  private arr: number[];
  private queries: [number, number][];
  private n: number;
  private block: number;

  constructor(arr: number[], queries: [number, number][]) {
    this.arr = arr;
    this.queries = queries;
    this.n = arr.length;
    this.block = Math.max(1, Math.ceil(Math.sqrt(this.n)));
  }

  solve(): number[] {
    const q = this.queries.length;
    const results = new Array<number>(q).fill(0);

    // Assign query indices and sort by block, then right endpoint
    const order = Array.from({ length: q }, (_, i) => i);
    order.sort((a, b) => {
      const [la, ra] = this.queries[a];
      const [lb, rb] = this.queries[b];
      const blockA = Math.floor(la / this.block);
      const blockB = Math.floor(lb / this.block);
      if (blockA !== blockB) return blockA - blockB;
      return blockA % 2 === 0 ? ra - rb : rb - ra;
    });

    const cnt = new Map<number, number>();
    let distinct = 0;

    const add = (i: number): void => {
      const v = this.arr[i];
      const c = (cnt.get(v) ?? 0) + 1;
      cnt.set(v, c);
      if (c === 1) distinct++;
    };

    const remove = (i: number): void => {
      const v = this.arr[i];
      const c = cnt.get(v)! - 1;
      cnt.set(v, c);
      if (c === 0) distinct--;
    };

    // Process queries block by block using the rollback technique
    let curBlock = -1;
    let r = 0;
    let savedDistinct = 0;
    const savedCnt = new Map<number, number>();

    for (const qi of order) {
      const [l, qr] = this.queries[qi];
      const lb = Math.floor(l / this.block);

      // New block: reset to block boundary
      if (lb !== curBlock) {
        // Rollback to saved state
        for (const [v, c] of savedCnt) cnt.set(v, c);
        distinct = savedDistinct;

        curBlock = lb;
        const blockEnd = Math.min((lb + 1) * this.block, this.n) - 1;

        // Reset everything outside block
        while (r > blockEnd + 1) {
          remove(--r);
        }
        r = blockEnd + 1;

        // Clear only left side
        // Full reset: clear all, restart
        cnt.clear();
        distinct = 0;
        r = (lb + 1) * this.block;

        // Save snapshot
        savedDistinct = distinct;
        savedCnt.clear();
        for (const [v, c] of cnt) savedCnt.set(v, c);
      }

      // Extend right side (only moves forward)
      while (r <= qr) {
        add(r++);
      }

      // Save current right state as snapshot
      const snapDistinct = distinct;
      const snapCnt = new Map(cnt);

      // Now extend left side temporarily
      let tempDistinct = distinct;
      const tempCnt = new Map(cnt);

      // Use temporary add for left side
      const tempAdd = (i: number): void => {
        const v = this.arr[i];
        const c = (tempCnt.get(v) ?? 0) + 1;
        tempCnt.set(v, c);
        if (c === 1) tempDistinct++;
      };

      let tempL = (lb + 1) * this.block;
      while (tempL > l) {
        tempAdd(--tempL);
      }

      results[qi] = tempDistinct;

      // Restore right state (left side was temporary)
      distinct = snapDistinct;
      cnt.clear();
      for (const [v, c] of snapCnt) cnt.set(v, c);
    }

    return results;
  }
}
