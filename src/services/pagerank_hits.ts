/**
 * PageRank and HITS (Hyperlink-Induced Topic Search) algorithms
 *
 * PageRank: Google's link analysis algorithm, models random surfer.
 * HITS: Computes hub and authority scores for directed graphs.
 */

/**
 * Compute PageRank scores for a directed graph.
 *
 * @param n - Number of nodes (0..n-1)
 * @param edges - Array of [from, to] directed edges
 * @param damping - Damping factor (default 0.85)
 * @param iterations - Number of power iterations
 * @returns Array of PageRank scores (sum = 1)
 */
export function pageRank(
  n: number,
  edges: number[][],
  damping: number = 0.85,
  iterations: number = 100
): number[] {
  // Build adjacency: outLinks[i] = list of nodes i points to
  const outLinks: number[][] = Array.from({ length: n }, () => []);
  const inLinks: number[][] = Array.from({ length: n }, () => []);

  for (const [from, to] of edges) {
    if (from !== to || edges.filter(([f, t]) => f === from).length > 1) {
      outLinks[from].push(to);
      inLinks[to].push(from);
    } else {
      outLinks[from].push(to);
      inLinks[to].push(from);
    }
  }

  // Handle dangling nodes (no outlinks) - treat as linking to all
  const isDangling = outLinks.map((links) => links.length === 0);

  let pr = new Array(n).fill(1 / n);

  for (let iter = 0; iter < iterations; iter++) {
    const newPr = new Array(n).fill(0);

    // Dangling node contribution
    let danglingSum = 0;
    for (let i = 0; i < n; i++) {
      if (isDangling[i]) danglingSum += pr[i];
    }

    for (let v = 0; v < n; v++) {
      // Contribution from in-links
      for (const u of inLinks[v]) {
        if (outLinks[u].length > 0) {
          newPr[v] += pr[u] / outLinks[u].length;
        }
      }
      // Teleportation + dangling redistribution
      newPr[v] = damping * newPr[v] + (1 - damping) / n;
      newPr[v] += damping * danglingSum / n;
    }

    // Normalize
    const total = newPr.reduce((a, b) => a + b, 0);
    for (let i = 0; i < n; i++) pr[i] = newPr[i] / total;
  }

  return pr;
}

/**
 * HITS (Hyperlink-Induced Topic Search) algorithm.
 * Computes hub scores (good outlinkers) and authority scores (good inlinkers).
 *
 * @param n - Number of nodes
 * @param edges - Array of [from, to] directed edges
 * @param iterations - Number of iterations
 * @returns { hub, authority } normalized score arrays
 */
export function hits(
  n: number,
  edges: number[][],
  iterations: number = 50
): { hub: number[]; authority: number[] } {
  const outLinks: number[][] = Array.from({ length: n }, () => []);
  const inLinks: number[][] = Array.from({ length: n }, () => []);

  for (const [from, to] of edges) {
    outLinks[from].push(to);
    inLinks[to].push(from);
  }

  let hub = new Array(n).fill(1);
  let authority = new Array(n).fill(1);

  for (let iter = 0; iter < iterations; iter++) {
    // Update authority: a[v] = sum of hub scores of pages pointing to v
    const newAuth = new Array(n).fill(0);
    for (let v = 0; v < n; v++) {
      for (const u of inLinks[v]) {
        newAuth[v] += hub[u];
      }
    }

    // Update hub: h[v] = sum of authority scores of pages v points to
    const newHub = new Array(n).fill(0);
    for (let v = 0; v < n; v++) {
      for (const u of outLinks[v]) {
        newHub[v] += newAuth[u];
      }
    }

    // Normalize
    const authNorm = Math.sqrt(newAuth.reduce((s, x) => s + x * x, 0)) || 1;
    const hubNorm = Math.sqrt(newHub.reduce((s, x) => s + x * x, 0)) || 1;

    authority = newAuth.map((x) => x / authNorm);
    hub = newHub.map((x) => x / hubNorm);
  }

  return { hub, authority };
}
