/**
 * Louvain Method for Community Detection
 *
 * Greedy modularity maximization in two phases:
 * Phase 1: Each node tries to join neighbor communities to improve modularity
 * Phase 2: Aggregate communities into super-nodes, repeat
 *
 * Reference: Blondel et al. 2008 "Fast unfolding of communities in large networks"
 */

/**
 * Compute modularity Q of a partition.
 * Q = (1/2m) * sum_{ij} [A_ij - k_i*k_j/(2m)] * delta(c_i, c_j)
 *
 * @param n - Number of nodes
 * @param edges - [from, to, weight] undirected edges
 * @param communities - community assignment for each node
 */
export function modularity(
  n: number,
  edges: [number, number, number][],
  communities: number[]
): number {
  const degree = new Array(n).fill(0);
  let totalWeight = 0;

  for (const [u, v, w] of edges) {
    degree[u] += w;
    degree[v] += w;
    totalWeight += w;
  }
  const m2 = 2 * totalWeight;
  if (m2 === 0) return 0;

  let Q = 0;
  for (const [u, v, w] of edges) {
    if (communities[u] === communities[v]) {
      Q += w - (degree[u] * degree[v]) / m2;
    }
  }
  // Undirected: each edge counted once, multiply by 2 for both directions then divide by m2
  Q = (2 * Q) / m2;
  return Q;
}

/**
 * Louvain community detection algorithm.
 *
 * @param n - Number of nodes
 * @param edges - [from, to, weight] undirected edges
 * @returns Community label for each node (labels are 0..n-1)
 */
export function louvain(
  n: number,
  edges: [number, number, number][]
): number[] {
  // Phase 1: greedy local optimization
  const community = Array.from({ length: n }, (_, i) => i);
  const degree = new Array(n).fill(0);
  let m2 = 0;

  // Build adjacency
  const adj: Map<number, number>[] = Array.from({ length: n }, () => new Map());
  for (const [u, v, w] of edges) {
    adj[u].set(v, (adj[u].get(v) ?? 0) + w);
    adj[v].set(u, (adj[v].get(u) ?? 0) + w);
    degree[u] += w;
    degree[v] += w;
    m2 += 2 * w;
  }

  if (m2 === 0) return community;

  // Phase 1: iterative local improvement
  let improved = true;
  while (improved) {
    improved = false;
    for (let i = 0; i < n; i++) {
      const ci = community[i];

      // Sum of weights to each community
      const commWeights = new Map<number, number>();
      for (const [j, w] of adj[i]) {
        const cj = community[j];
        commWeights.set(cj, (commWeights.get(cj) ?? 0) + w);
      }

      // Sum of degrees in current community (excluding i itself)
      let sigmaIn = 0; // total weight within community ci
      let sigmaTot = 0; // total degree of nodes in ci
      for (let k = 0; k < n; k++) {
        if (k !== i && community[k] === ci) {
          sigmaTot += degree[k];
          const wki = adj[k].get(i) ?? 0;
          sigmaIn += wki;
        }
      }

      let bestDelta = 0;
      let bestComm = ci;

      for (const [cj, kIIn] of commWeights) {
        if (cj === ci) continue;

        // Compute delta modularity for moving i from ci to cj
        // delta Q = [k_{i,in_new}/m - sigma_tot_new * k_i / m^2]
        //         - [k_{i,in_old}/m - sigma_tot_old * k_i / m^2]

        // Contribution from leaving ci
        const leaveGain = -(sigmaIn / (m2 / 2)) + (sigmaTot * degree[i]) / (m2 * m2 / 4);

        // Sum degrees in target community cj
        let sigmaTotCj = 0;
        for (let k = 0; k < n; k++) {
          if (community[k] === cj) sigmaTotCj += degree[k];
        }

        // Contribution from joining cj
        const joinGain = kIIn / (m2 / 2) - (sigmaTotCj * degree[i]) / (m2 * m2 / 4);

        const delta = leaveGain + joinGain;
        if (delta > bestDelta) {
          bestDelta = delta;
          bestComm = cj;
        }
      }

      if (bestComm !== ci) {
        community[i] = bestComm;
        improved = true;
      }
    }
  }

  // Relabel communities to be contiguous 0..k-1
  const labelMap = new Map<number, number>();
  let nextLabel = 0;
  for (let i = 0; i < n; i++) {
    if (!labelMap.has(community[i])) {
      labelMap.set(community[i], nextLabel++);
    }
    community[i] = labelMap.get(community[i])!;
  }

  return community;
}
