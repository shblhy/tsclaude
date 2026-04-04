/**
 * Stoer-Wagner Global Minimum Cut Algorithm
 * O(V^3) or O(V * E + V^2 log V) time complexity
 * Finds the minimum cut of an undirected weighted graph
 */

export interface MinCutResult {
  minCut: number;
  partition: number[]; // nodes on one side of the min cut
}

export function stoerWagnerMinCut(
  n: number,
  edges: number[][]
): MinCutResult {
  // Build adjacency matrix
  const w: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (const [u, v, weight] of edges) {
    w[u][v] += weight;
    w[v][u] += weight;
  }

  let minCut = Infinity;
  let bestPartition: number[] = [];

  // merged[i] tracks which original nodes are in merged node i
  const merged: number[][] = Array.from({ length: n }, (_, i) => [i]);
  const active = new Array(n).fill(true);

  // Run n-1 phases of minimum cut phase
  for (let phase = 0; phase < n - 1; phase++) {
    // Minimum cut phase: find the last two nodes added (s and t)
    const key = new Array(n).fill(0);
    const inA = new Array(n).fill(false);
    let prev = -1;
    let last = -1;

    for (let i = 0; i < n - phase; i++) {
      // Find the node not in A with maximum key
      let maxKey = -1;
      let maxNode = -1;
      for (let v = 0; v < n; v++) {
        if (active[v] && !inA[v] && key[v] > maxKey) {
          maxKey = key[v];
          maxNode = v;
        }
        // Also handle first iteration (all keys = 0)
        if (active[v] && !inA[v] && maxNode === -1) {
          maxNode = v;
        }
      }

      inA[maxNode] = true;
      prev = last;
      last = maxNode;

      // Update keys
      for (let v = 0; v < n; v++) {
        if (active[v] && !inA[v]) {
          key[v] += w[maxNode][v];
        }
      }
    }

    // The cut of the phase is key[last]
    const cutValue = key[last];
    if (cutValue < minCut) {
      minCut = cutValue;
      bestPartition = [...merged[last]];
    }

    // Merge last into prev
    for (let v = 0; v < n; v++) {
      w[prev][v] += w[last][v];
      w[v][prev] += w[v][last];
    }
    merged[prev].push(...merged[last]);
    active[last] = false;
  }

  return { minCut, partition: bestPartition };
}
