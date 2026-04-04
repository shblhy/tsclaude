/** Hamming distance utilities: pairwise distance matrix, nearest neighbor, and popcount */

/** Compute Hamming distance between two equal-length strings */
export function hammingDistance(a: string, b: string): number {
  if (a.length !== b.length) throw new Error('Strings must have equal length');
  let count = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) count++;
  }
  return count;
}

/** Compute n×n pairwise Hamming distance matrix for an array of strings */
export function hammingDistanceMatrix(words: string[]): number[][] {
  const n = words.length;
  const mat: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const d = hammingDistance(words[i], words[j]);
      mat[i][j] = d;
      mat[j][i] = d;
    }
  }
  return mat;
}

/** Find the nearest neighbor in corpus by Hamming distance */
export function nearestNeighborHamming(query: string, corpus: string[]): string {
  if (corpus.length === 0) throw new Error('Empty corpus');
  let best = corpus[0];
  let bestDist = hammingDistance(query, corpus[0]);
  for (let i = 1; i < corpus.length; i++) {
    const d = hammingDistance(query, corpus[i]);
    if (d < bestDist) { bestDist = d; best = corpus[i]; }
  }
  return best;
}

/** Compute Hamming weight (number of set bits) of a 32-bit integer */
export function hammingWeight(n: number): number {
  n = n >>> 0;
  n = n - ((n >>> 1) & 0x55555555);
  n = (n & 0x33333333) + ((n >>> 2) & 0x33333333);
  n = (n + (n >>> 4)) & 0x0f0f0f0f;
  return (n * 0x01010101) >>> 24;
}
