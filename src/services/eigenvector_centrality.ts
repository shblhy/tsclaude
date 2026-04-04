/**
 * Eigenvector centrality via power iteration for undirected graphs.
 * Returns L2-normalised eigenvector corresponding to dominant eigenvalue.
 *
 * HITS algorithm (Kleinberg) for directed graphs.
 * Returns hub and authority scores.
 */
export function eigenvectorCentrality(
  n: number,
  adj: number[][],
  maxIter: number = 100,
  tol: number = 1e-8
): number[] {
  let x = new Array(n).fill(1 / Math.sqrt(n));

  for (let iter = 0; iter < maxIter; iter++) {
    const next = new Array(n).fill(0);
    for (let v = 0; v < n; v++)
      for (const u of adj[v]) next[v] += x[u];

    const norm = Math.sqrt(next.reduce((s, v) => s + v * v, 0));
    if (norm === 0) break;
    const newX = next.map(v => v / norm);

    let diff = 0;
    for (let i = 0; i < n; i++) diff += Math.abs(newX[i] - x[i]);
    x = newX;
    if (diff < tol) break;
  }
  return x;
}

export interface HITSResult { hub: number[]; authority: number[] }

export function hitsAlgorithm(
  n: number,
  edges: number[][],
  maxIter: number = 100,
  tol: number = 1e-8
): HITSResult {
  // Build out-edges and in-edges
  const out: number[][] = Array.from({ length: n }, () => []);
  const inE: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) { out[u].push(v); inE[v].push(u); }

  let hub = new Array(n).fill(1);
  let auth = new Array(n).fill(1);

  for (let iter = 0; iter < maxIter; iter++) {
    // auth[v] = sum hub[u] for u -> v
    const newAuth = new Array(n).fill(0);
    for (let v = 0; v < n; v++) for (const u of inE[v]) newAuth[v] += hub[u];
    // hub[u] = sum auth[v] for u -> v
    const newHub = new Array(n).fill(0);
    for (let u = 0; u < n; u++) for (const v of out[u]) newHub[u] += newAuth[v];

    const normA = Math.sqrt(newAuth.reduce((s, v) => s + v * v, 0)) || 1;
    const normH = Math.sqrt(newHub.reduce((s, v) => s + v * v, 0)) || 1;
    const na = newAuth.map(v => v / normA);
    const nh = newHub.map(v => v / normH);

    let diff = 0;
    for (let i = 0; i < n; i++) diff += Math.abs(na[i] - auth[i]) + Math.abs(nh[i] - hub[i]);
    auth = na; hub = nh;
    if (diff < tol) break;
  }
  return { hub, authority: auth };
}
