// K-Means clustering: Lloyd's algorithm with random init, O(n*k*d*iters)

export interface KMeansResult {
  labels: number[];
  centroids: number[][];
  iterations: number;
}

function dist2(a: number[], b: number[]): number {
  return a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0);
}

function seededRand(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

export function kMeans(
  points: number[][], k: number, seed = 0, maxIter = 300
): KMeansResult {
  const n = points.length, d = points[0].length;
  const rand = seededRand(seed);

  // Random init
  const used = new Set<number>();
  const centroids: number[][] = [];
  while (centroids.length < k) {
    const idx = Math.floor(rand() * n);
    if (!used.has(idx)) { used.add(idx); centroids.push([...points[idx]]); }
  }

  const labels = new Int32Array(n);
  let iter = 0;

  for (; iter < maxIter; iter++) {
    let changed = false;
    // Assign
    for (let i = 0; i < n; i++) {
      let best = 0, bestD = Infinity;
      for (let j = 0; j < k; j++) {
        const d2 = dist2(points[i], centroids[j]);
        if (d2 < bestD) { bestD = d2; best = j; }
      }
      if (labels[i] !== best) { labels[i] = best; changed = true; }
    }
    if (!changed) break;

    // Update centroids
    const sums = Array.from({ length: k }, () => new Float64Array(d));
    const counts = new Int32Array(k);
    for (let i = 0; i < n; i++) {
      const l = labels[i];
      counts[l]++;
      for (let j = 0; j < d; j++) sums[l][j] += points[i][j];
    }
    for (let j = 0; j < k; j++) {
      if (counts[j] > 0) {
        centroids[j] = Array.from(sums[j]).map(v => v / counts[j]);
      }
    }
  }

  return { labels: Array.from(labels), centroids, iterations: iter };
}
