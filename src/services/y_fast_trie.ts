/**
 * Y-Fast Trie: Improves on X-Fast Trie with O(log log U) expected time
 * for predecessor/successor queries.
 * Uses an X-Fast Trie as an index into balanced BSTs (represented as sorted arrays).
 * Representatives are stored in the X-Fast Trie, and each representative
 * manages a bucket of ~log(U) elements.
 */

export class YFastTrie {
  private w: number;
  private universe: number;
  private bucketSize: number;
  // Map from representative -> sorted bucket of elements
  private buckets: Map<number, number[]>;
  // X-Fast Trie index: stores representatives
  private xft: Set<number>; // simplified: sorted representatives
  private sortedReps: number[];

  constructor(w: number) {
    this.w = w;
    this.universe = 1 << w;
    this.bucketSize = Math.max(1, w); // ~log(U) bucket size
    this.buckets = new Map();
    this.xft = new Set();
    this.sortedReps = [];
  }

  contains(x: number): boolean {
    const rep = this._findRep(x);
    if (rep === null) return false;
    const bucket = this.buckets.get(rep)!;
    return this._bsearch(bucket, x) >= 0;
  }

  insert(x: number): void {
    if (this.contains(x)) return;

    // Find which bucket to insert into
    let rep = this._findRep(x);
    if (rep === null) {
      // No bucket covers x; create a new bucket
      rep = x;
      this.buckets.set(rep, [x]);
      this._insertRep(rep);
      return;
    }

    const bucket = this.buckets.get(rep)!;
    const idx = ~this._bsearchInsert(bucket, x);
    bucket.splice(idx, 0, x);

    // If bucket is too large, split it
    if (bucket.length > 2 * this.bucketSize) {
      this._splitBucket(rep);
    }
  }

  delete(x: number): void {
    const rep = this._findRep(x);
    if (rep === null) return;
    const bucket = this.buckets.get(rep)!;
    const pos = this._bsearch(bucket, x);
    if (pos < 0) return;
    bucket.splice(pos, 1);

    if (bucket.length === 0) {
      this.buckets.delete(rep);
      this._deleteRep(rep);
    } else if (x === rep) {
      // Representative was deleted; promote new representative
      const newRep = bucket[0];
      this.buckets.delete(rep);
      this.buckets.set(newRep, bucket);
      this._deleteRep(rep);
      this._insertRep(newRep);
    }
  }

  successor(x: number): number | null {
    // Find the representative >= x
    const repIdx = this._findRepIdx(x);
    // Check bucket at repIdx and repIdx-1
    for (let i = Math.max(0, repIdx - 1); i <= repIdx && i < this.sortedReps.length; i++) {
      const rep = this.sortedReps[i];
      const bucket = this.buckets.get(rep)!;
      for (const v of bucket) {
        if (v > x) return v;
      }
    }
    // Check next bucket
    if (repIdx < this.sortedReps.length) {
      const rep = this.sortedReps[repIdx];
      const bucket = this.buckets.get(rep)!;
      for (const v of bucket) {
        if (v > x) return v;
      }
    }
    return null;
  }

  predecessor(x: number): number | null {
    const repIdx = this._findRepIdx(x);
    // Check bucket at repIdx and repIdx-1
    for (let i = repIdx; i >= Math.max(0, repIdx - 1); i--) {
      if (i >= this.sortedReps.length) continue;
      const rep = this.sortedReps[i];
      const bucket = this.buckets.get(rep)!;
      for (let j = bucket.length - 1; j >= 0; j--) {
        if (bucket[j] < x) return bucket[j];
      }
    }
    return null;
  }

  private _findRep(x: number): number | null {
    if (this.sortedReps.length === 0) return null;
    // Find rep with rep <= x and bucket may contain x
    // Binary search for largest rep <= x
    let lo = 0, hi = this.sortedReps.length - 1;
    let result = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (this.sortedReps[mid] <= x) {
        result = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    if (result < 0) return null;
    return this.sortedReps[result];
  }

  private _findRepIdx(x: number): number {
    // Find index of first rep > x
    let lo = 0, hi = this.sortedReps.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (this.sortedReps[mid] <= x) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }

  private _insertRep(rep: number): void {
    this.xft.add(rep);
    const idx = this._bsearchInsert(this.sortedReps, rep);
    this.sortedReps.splice(~idx, 0, rep);
  }

  private _deleteRep(rep: number): void {
    this.xft.delete(rep);
    const idx = this._bsearch(this.sortedReps, rep);
    if (idx >= 0) this.sortedReps.splice(idx, 1);
  }

  private _splitBucket(rep: number): void {
    const bucket = this.buckets.get(rep)!;
    const mid = bucket.length >> 1;
    const left = bucket.slice(0, mid);
    const right = bucket.slice(mid);
    const newRep = right[0];

    this.buckets.set(rep === left[0] ? rep : left[0], left);
    if (rep !== left[0]) {
      this._deleteRep(rep);
      this._insertRep(left[0]);
      this.buckets.delete(rep);
      this.buckets.set(left[0], left);
    } else {
      this.buckets.set(rep, left);
    }

    this.buckets.set(newRep, right);
    this._insertRep(newRep);
  }

  private _bsearch(arr: number[], x: number): number {
    let lo = 0, hi = arr.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (arr[mid] === x) return mid;
      if (arr[mid] < x) lo = mid + 1;
      else hi = mid - 1;
    }
    return -1;
  }

  private _bsearchInsert(arr: number[], x: number): number {
    let lo = 0, hi = arr.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (arr[mid] < x) lo = mid + 1;
      else hi = mid;
    }
    return ~lo;
  }
}
