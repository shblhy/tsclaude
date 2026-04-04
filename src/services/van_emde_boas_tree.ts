/**
 * Van Emde Boas Tree - O(log log U) operations for integer universes.
 * Simplified implementation for universe size U (must be power of 2).
 */
export class VanEmdeBoasTree {
  private u: number;
  private _min: number | null = null;
  private _max: number | null = null;
  private _summary: VanEmdeBoasTree | null = null;
  private _clusters: Map<number, VanEmdeBoasTree> = new Map();
  private sqrtU: number;

  constructor(u: number) {
    this.u = u;
    this.sqrtU = Math.ceil(Math.sqrt(u));
  }

  contains(x: number): boolean {
    if (x === this._min || x === this._max) return true;
    if (this.u <= 2) return false;
    const c = Math.floor(x / this.sqrtU);
    const cluster = this._clusters.get(c);
    if (!cluster) return false;
    return cluster.contains(x % this.sqrtU);
  }

  min(): number | null { return this._min; }
  max(): number | null { return this._max; }

  private _emptyInsert(x: number): void {
    this._min = x;
    this._max = x;
  }

  insert(x: number): void {
    if (this._min === null) {
      this._emptyInsert(x);
      return;
    }
    let val = x;
    if (val < this._min) {
      const tmp = val; val = this._min; this._min = tmp;
    }
    if (this.u > 2) {
      const c = Math.floor(val / this.sqrtU);
      const pos = val % this.sqrtU;
      if (!this._clusters.has(c)) {
        this._clusters.set(c, new VanEmdeBoasTree(this.sqrtU));
      }
      const cluster = this._clusters.get(c)!;
      if (cluster.min() === null) {
        if (!this._summary) this._summary = new VanEmdeBoasTree(this.sqrtU);
        this._summary.insert(c);
        cluster._emptyInsert(pos);
      } else {
        cluster.insert(pos);
      }
    }
    if (val > (this._max ?? -1)) this._max = val;
  }

  delete(x: number): void {
    if (this._min === this._max) {
      this._min = null;
      this._max = null;
      return;
    }
    if (this.u <= 2) {
      this._min = x === 0 ? 1 : 0;
      this._max = this._min;
      return;
    }
    let val = x;
    if (val === this._min) {
      const firstCluster = this._summary?.min() ?? null;
      if (firstCluster === null) {
        this._min = this._max;
        return;
      }
      const clusterMin = this._clusters.get(firstCluster)?.min() ?? 0;
      val = firstCluster * this.sqrtU + clusterMin;
      this._min = val;
    }
    const c = Math.floor(val / this.sqrtU);
    const pos = val % this.sqrtU;
    const cluster = this._clusters.get(c);
    if (cluster) {
      cluster.delete(pos);
      if (cluster.min() === null) {
        this._summary?.delete(c);
        this._clusters.delete(c);
        if (val === this._max) {
          const sumMax = this._summary?.max() ?? null;
          if (sumMax === null) {
            this._max = this._min;
          } else {
            this._max = sumMax * this.sqrtU + (this._clusters.get(sumMax)?.max() ?? 0);
          }
        }
      } else if (val === this._max) {
        this._max = c * this.sqrtU + (cluster.max() ?? 0);
      }
    }
  }

  successor(x: number): number | null {
    if (this.u <= 2) {
      if (x === 0 && this._max === 1) return 1;
      return null;
    }
    if (this._min !== null && x < this._min) return this._min;
    const c = Math.floor(x / this.sqrtU);
    const pos = x % this.sqrtU;
    const cluster = this._clusters.get(c);
    const maxLow = cluster?.max() ?? null;
    if (maxLow !== null && pos < maxLow) {
      const offset = cluster!.successor(pos);
      return offset !== null ? c * this.sqrtU + offset : null;
    }
    const succCluster = this._summary?.successor(c) ?? null;
    if (succCluster === null) return null;
    const offset = this._clusters.get(succCluster)?.min() ?? 0;
    return succCluster * this.sqrtU + offset;
  }

  predecessor(x: number): number | null {
    if (this.u <= 2) {
      if (x === 1 && this._min === 0) return 0;
      return null;
    }
    if (this._max !== null && x > this._max) return this._max;
    const c = Math.floor(x / this.sqrtU);
    const pos = x % this.sqrtU;
    const cluster = this._clusters.get(c);
    const minLow = cluster?.min() ?? null;
    if (minLow !== null && pos > minLow) {
      const offset = cluster!.predecessor(pos);
      return offset !== null ? c * this.sqrtU + offset : null;
    }
    const predCluster = this._summary?.predecessor(c) ?? null;
    if (predCluster === null) {
      if (this._min !== null && x > this._min) return this._min;
      return null;
    }
    const offset = this._clusters.get(predCluster)?.max() ?? 0;
    return predCluster * this.sqrtU + offset;
  }
}
