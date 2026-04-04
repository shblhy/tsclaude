/**
 * Lloyd's Algorithm for K-Means Clustering.
 * Iteratively assigns points to nearest centroid and recomputes centroids.
 * Uses k-means++ initialization for better convergence.
 * Time per iteration: O(n*k*d)  Convergence: typically O(iterations)
 */

export class LloydKMeans {
  private k: number;
  private maxIter: number;
  private centroids: number[][] = [];
  private labels_: number[] = [];
  private inertia_: number = Infinity;
  private rng: () => number;

  constructor(k: number, maxIter = 300, seed = 0) {
    this.k = k;
    this.maxIter = maxIter;
    let s = seed >>> 0;
    this.rng = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 0x100000000;
    };
  }

  private dist2(a: number[], b: number[]): number {
    let s = 0;
    for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) ** 2;
    return s;
  }

  /** K-Means++ initialization */
  private initCentroids(points: number[][]): number[][] {
    const n = points.length;
    const centroids: number[][] = [];
    // Pick first centroid randomly
    centroids.push([...points[Math.floor(this.rng() * n)]]);

    for (let c = 1; c < this.k; c++) {
      // Compute distance from each point to nearest centroid
      const dists = points.map((p) =>
        Math.min(...centroids.map((ct) => this.dist2(p, ct)))
      );
      const total = dists.reduce((a, b) => a + b, 0);
      // Weighted random selection
      let r = this.rng() * total;
      let idx = 0;
      for (let i = 0; i < n; i++) {
        r -= dists[i];
        if (r <= 0) { idx = i; break; }
      }
      centroids.push([...points[idx]]);
    }
    return centroids;
  }

  fit(points: number[][]): number[] {
    const n = points.length;
    const d = points[0].length;
    const k = Math.min(this.k, n);

    this.centroids = this.initCentroids(points);
    this.labels_ = new Array(n).fill(0);

    for (let iter = 0; iter < this.maxIter; iter++) {
      // Assignment step
      let changed = false;
      for (let i = 0; i < n; i++) {
        let best = 0;
        let bestDist = this.dist2(points[i], this.centroids[0]);
        for (let c = 1; c < k; c++) {
          const dist = this.dist2(points[i], this.centroids[c]);
          if (dist < bestDist) { bestDist = dist; best = c; }
        }
        if (this.labels_[i] !== best) { this.labels_[i] = best; changed = true; }
      }

      if (!changed) break;

      // Update step: recompute centroids
      const sums = Array.from({ length: k }, () => new Array(d).fill(0));
      const counts = new Array(k).fill(0);
      for (let i = 0; i < n; i++) {
        const c = this.labels_[i];
        counts[c]++;
        for (let j = 0; j < d; j++) sums[c][j] += points[i][j];
      }
      for (let c = 0; c < k; c++) {
        if (counts[c] > 0) {
          this.centroids[c] = sums[c].map((s) => s / counts[c]);
        }
      }
    }

    // Compute inertia
    this.inertia_ = 0;
    for (let i = 0; i < n; i++) {
      this.inertia_ += this.dist2(points[i], this.centroids[this.labels_[i]]);
    }

    return this.labels_;
  }

  predict(point: number[]): number {
    let best = 0;
    let bestDist = this.dist2(point, this.centroids[0]);
    for (let c = 1; c < this.centroids.length; c++) {
      const d = this.dist2(point, this.centroids[c]);
      if (d < bestDist) { bestDist = d; best = c; }
    }
    return best;
  }

  getCentroids(): number[][] { return this.centroids; }
  getInertia(): number { return this.inertia_; }
  getLabels(): number[] { return this.labels_; }
}
