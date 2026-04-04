/** Spectral clustering using normalized Laplacian and k-means on eigenvectors */

/** Build Gaussian (RBF) affinity matrix from 2D points */
export function buildGaussianAffinity(points: number[][], sigma: number): number[][] {
  const n = points.length;
  const W: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  const s2 = 2 * sigma * sigma;
  for (let i = 0; i < n; i++) {
    for (let j = i; j < n; j++) {
      let dist2 = 0;
      for (let d = 0; d < points[i].length; d++) {
        const diff = points[i][d] - points[j][d];
        dist2 += diff * diff;
      }
      const w = Math.exp(-dist2 / s2);
      W[i][j] = w;
      W[j][i] = w;
    }
  }
  return W;
}

/** Compute normalized symmetric Laplacian L_sym = I - D^{-1/2} W D^{-1/2} */
function normalizedLaplacian(W: number[][]): number[][] {
  const n = W.length;
  const d = W.map(row => row.reduce((s, v) => s + v, 0));
  const dinvSqrt = d.map(di => di > 0 ? 1 / Math.sqrt(di) : 0);
  const L: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) =>
      i === j ? 1 - W[i][j] * dinvSqrt[i] * dinvSqrt[j]
               : -W[i][j] * dinvSqrt[i] * dinvSqrt[j])
  );
  return L;
}

/** Power iteration to get approximate smallest eigenvectors of L */
function powerIteration(L: number[][], k: number, n: number, iters = 100): number[][] {
  // We want smallest eigenvectors; use L instead of I-L trick via deflation
  // Simple approach: use randomized initial vectors and orthogonalize
  let vecs: number[][] = Array.from({ length: k }, () => {
    const v = Array.from({ length: n }, () => Math.random() - 0.5);
    return normalize(v);
  });

  // Simultaneously iterate: find k smallest eigenvectors
  // Since L is PSD with eigenvalues in [0,2], we solve for (2I - L) largest
  for (let iter = 0; iter < iters; iter++) {
    for (let vi = 0; vi < k; vi++) {
      // Multiply by (2I - L) = shift to make smallest eig of L -> largest
      const v = vecs[vi];
      const newV = new Array(n).fill(0);
      for (let i = 0; i < n; i++) {
        newV[i] = 2 * v[i];
        for (let j = 0; j < n; j++) newV[i] -= L[i][j] * v[j];
      }
      // Orthogonalize against previous vectors
      for (let prev = 0; prev < vi; prev++) {
        const dot = newV.reduce((s, x, idx) => s + x * vecs[prev][idx], 0);
        for (let i = 0; i < n; i++) newV[i] -= dot * vecs[prev][i];
      }
      vecs[vi] = normalize(newV);
    }
  }
  return vecs;
}

function normalize(v: number[]): number[] {
  const norm = Math.sqrt(v.reduce((s, x) => s + x * x, 0));
  return norm > 0 ? v.map(x => x / norm) : v;
}

/** Simple k-means on rows of matrix (each row is a point) */
function kmeans(rows: number[][], k: number, iters = 50): number[] {
  const n = rows.length;
  const dim = rows[0].length;
  // Initialize centroids using first k rows
  let centroids = rows.slice(0, k).map(r => [...r]);
  let labels = new Array(n).fill(0);

  for (let iter = 0; iter < iters; iter++) {
    // Assign
    for (let i = 0; i < n; i++) {
      let bestDist = Infinity, best = 0;
      for (let c = 0; c < k; c++) {
        let d = 0;
        for (let d2 = 0; d2 < dim; d2++) {
          const diff = rows[i][d2] - centroids[c][d2];
          d += diff * diff;
        }
        if (d < bestDist) { bestDist = d; best = c; }
      }
      labels[i] = best;
    }
    // Update centroids
    const counts = new Array(k).fill(0);
    const sums: number[][] = Array.from({ length: k }, () => new Array(dim).fill(0));
    for (let i = 0; i < n; i++) {
      counts[labels[i]]++;
      for (let d2 = 0; d2 < dim; d2++) sums[labels[i]][d2] += rows[i][d2];
    }
    for (let c = 0; c < k; c++) {
      if (counts[c] > 0) centroids[c] = sums[c].map(s => s / counts[c]);
    }
  }
  return labels;
}

/**
 * Spectral clustering: cluster n points given their affinity matrix W into k clusters.
 * Returns label array of length n.
 */
export function spectralClustering(W: number[][], k: number, n: number): number[] {
  if (k === 1) return new Array(n).fill(0);
  const L = normalizedLaplacian(W);
  const eigvecs = powerIteration(L, k, n);
  // Build feature matrix: each row i gets components eigvecs[j][i]
  const rows = Array.from({ length: n }, (_, i) => eigvecs.map(ev => ev[i]));
  // Normalize rows
  const normRows = rows.map(r => normalize(r));
  return kmeans(normRows, k);
}
