/**
 * Interval Graph - a graph where each vertex represents an interval,
 * and two vertices are connected iff their intervals overlap.
 * Supports chromatic number, maximum clique, and independent set.
 */

export class IntervalGraph {
  private intervals: [number, number][];
  private adj: boolean[][];
  private n: number;

  constructor(intervals: [number, number][]) {
    this.intervals = intervals;
    this.n = intervals.length;
    this.adj = Array.from({ length: this.n }, () => new Array(this.n).fill(false));
    this.buildEdges();
  }

  private overlaps(a: [number, number], b: [number, number]): boolean {
    return a[0] <= b[1] && b[0] <= a[1];
  }

  private buildEdges(): void {
    for (let i = 0; i < this.n; i++) {
      for (let j = i + 1; j < this.n; j++) {
        if (this.overlaps(this.intervals[i], this.intervals[j])) {
          this.adj[i][j] = true;
          this.adj[j][i] = true;
        }
      }
    }
  }

  hasEdge(u: number, v: number): boolean {
    return this.adj[u][v];
  }

  adjacencyList(): number[][] {
    return this.adj.map((row, i) =>
      row.map((v, j) => (v ? j : -1)).filter(j => j !== -1)
    );
  }

  /**
   * Maximum independent set using greedy interval scheduling.
   * Returns indices of non-overlapping intervals.
   */
  maximumIndependentSet(): number[] {
    const sorted = [...this.intervals.keys()].sort(
      (a, b) => this.intervals[a][1] - this.intervals[b][1]
    );
    const result: number[] = [];
    let lastEnd = -Infinity;
    for (const idx of sorted) {
      if (this.intervals[idx][0] > lastEnd) {
        result.push(idx);
        lastEnd = this.intervals[idx][1];
      }
    }
    return result;
  }

  /**
   * Chromatic number = max clique size for interval graphs.
   * Equals the maximum number of simultaneously overlapping intervals.
   */
  chromaticNumber(): number {
    if (this.n === 0) return 0;
    const events: [number, number][] = [];
    for (const [s, e] of this.intervals) {
      events.push([s, 1]);
      events.push([e, -1]);
    }
    events.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
    let max = 0, cur = 0;
    for (const [, delta] of events) {
      cur += delta;
      if (cur > max) max = cur;
    }
    return max;
  }

  /**
   * Maximum clique = set of mutually overlapping intervals.
   * For interval graphs, this equals the chromatic number.
   */
  maximumClique(): number[] {
    if (this.n === 0) return [];
    // Find the time point with most overlapping intervals
    const events: [number, number, number][] = [];
    for (let i = 0; i < this.n; i++) {
      events.push([this.intervals[i][0], 1, i]);
      events.push([this.intervals[i][1], -1, i]);
    }
    events.sort((a, b) => a[0] - b[0] || b[1] - a[1]);

    let best: number[] = [];
    const active = new Set<number>();
    for (const [, delta, idx] of events) {
      if (delta === 1) {
        active.add(idx);
        if (active.size > best.length) best = [...active];
      } else {
        active.delete(idx);
      }
    }
    return best;
  }
}
