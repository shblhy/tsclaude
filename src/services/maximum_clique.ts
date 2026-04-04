/**
 * Bron-Kerbosch Algorithm for Maximum Clique Enumeration
 *
 * Enumerates all maximal cliques in an undirected graph.
 * With pivoting, runs in O(3^(n/3)) worst-case.
 * Used in: social network analysis, bioinformatics, coding theory.
 */

/**
 * Bron-Kerbosch algorithm with pivoting (Tomita variant).
 * Returns all maximal cliques.
 *
 * @param n - Number of nodes
 * @param adj - Adjacency list (each adj[i] is sorted list of neighbors)
 * @returns Array of maximal cliques (each clique is a sorted array of nodes)
 */
export function bronKerbosch(n: number, adj: number[][]): number[][] {
  const result: number[][] = [];
  const adjSet: Set<number>[] = adj.map((neighbors) => new Set(neighbors));

  function bk(R: number[], P: number[], X: number[]): void {
    if (P.length === 0 && X.length === 0) {
      result.push([...R].sort((a, b) => a - b));
      return;
    }
    if (P.length === 0) return;

    // Choose pivot: node in P∪X with most neighbors in P
    const PX = [...P, ...X];
    let pivot = PX[0];
    let maxNeighbors = -1;
    for (const u of PX) {
      const count = P.filter((v) => adjSet[u].has(v)).length;
      if (count > maxNeighbors) {
        maxNeighbors = count;
        pivot = u;
      }
    }

    // Iterate over P \ N(pivot)
    const candidates = P.filter((v) => !adjSet[pivot].has(v));
    for (const v of candidates) {
      const newP = P.filter((u) => adjSet[v].has(u));
      const newX = X.filter((u) => adjSet[v].has(u));
      bk([...R, v], newP, newX);
      P = P.filter((u) => u !== v);
      X = [...X, v];
    }
  }

  const allNodes = Array.from({ length: n }, (_, i) => i);
  bk([], allNodes, []);
  return result;
}

/**
 * Find the maximum clique (largest clique) in the graph.
 * Uses Bron-Kerbosch with branch-and-bound pruning.
 *
 * @param n - Number of nodes
 * @param adj - Adjacency list
 * @returns The maximum clique as a sorted array of nodes
 */
export function maximumClique(n: number, adj: number[][]): number[] {
  const adjSet: Set<number>[] = adj.map((neighbors) => new Set(neighbors));
  let best: number[] = [];

  function bk(R: number[], P: number[], X: number[]): void {
    if (P.length === 0 && X.length === 0) {
      if (R.length > best.length) best = [...R];
      return;
    }
    // Prune: even if all P nodes join R, can't beat best
    if (R.length + P.length <= best.length) return;

    if (P.length === 0) return;

    // Choose pivot
    const PX = [...P, ...X];
    let pivot = PX[0];
    let maxN = -1;
    for (const u of PX) {
      const cnt = P.filter((v) => adjSet[u].has(v)).length;
      if (cnt > maxN) {
        maxN = cnt;
        pivot = u;
      }
    }

    const candidates = P.filter((v) => !adjSet[pivot].has(v));
    for (const v of candidates) {
      const newP = P.filter((u) => adjSet[v].has(u));
      const newX = X.filter((u) => adjSet[v].has(u));
      bk([...R, v], newP, newX);
      P = P.filter((u) => u !== v);
      X = [...X, v];
    }
  }

  const allNodes = Array.from({ length: n }, (_, i) => i);
  bk([], allNodes, []);
  return best.sort((a, b) => a - b);
}
