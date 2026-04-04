/**
 * Tree DP: classic dynamic programming on trees.
 * Includes: max independent set, min vertex cover, tree diameter, max path sum.
 * All run in O(n) time using DFS with memoization.
 */

export type AdjList = number[][];

/** Build adjacency list from edge list */
export function buildTree(n: number, edges: [number, number][]): AdjList {
  const adj: AdjList = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    adj[u].push(v);
    adj[v].push(u);
  }
  return adj;
}

/**
 * Maximum Independent Set on a tree.
 * dp[v][0] = max independent set in subtree of v when v is NOT selected
 * dp[v][1] = max independent set in subtree of v when v IS selected
 */
export function maxIndependentSet(adj: AdjList, n: number, root = 0): number {
  const dp: [number, number][] = new Array(n).fill(null).map(() => [0, 0]);
  const visited = new Uint8Array(n);

  function dfs(v: number): void {
    visited[v] = 1;
    dp[v][1] = 1; // v is selected
    dp[v][0] = 0; // v is not selected

    for (const u of adj[v]) {
      if (visited[u]) continue;
      dfs(u);
      // If v is selected, children cannot be
      dp[v][1] += dp[u][0];
      // If v is not selected, children can be selected or not
      dp[v][0] += Math.max(dp[u][0], dp[u][1]);
    }
  }

  dfs(root);
  return Math.max(dp[root][0], dp[root][1]);
}

/**
 * Minimum Vertex Cover on a tree (König's theorem: MVC = n - MIS).
 */
export function minVertexCover(adj: AdjList, n: number, root = 0): number {
  return n - maxIndependentSet(adj, n, root);
}

/**
 * Tree Diameter: longest path in the tree (in number of edges).
 * Uses two-pass DFS or single-pass with max depth tracking.
 */
export function treeDiameter(adj: AdjList, n: number): number {
  if (n <= 1) return 0;

  let diameter = 0;
  const depth = new Int32Array(n).fill(-1);

  function dfs(v: number, parent: number): number {
    depth[v] = 0;
    let maxDepth1 = 0; // longest branch
    let maxDepth2 = 0; // second longest branch

    for (const u of adj[v]) {
      if (u === parent) continue;
      const d = dfs(u, v) + 1;
      if (d > maxDepth1) {
        maxDepth2 = maxDepth1;
        maxDepth1 = d;
      } else if (d > maxDepth2) {
        maxDepth2 = d;
      }
    }

    // Diameter through v = sum of two longest branches
    const localDiam = maxDepth1 + maxDepth2;
    if (localDiam > diameter) diameter = localDiam;

    return maxDepth1;
  }

  dfs(0, -1);
  return diameter;
}

/**
 * Maximum path sum in a weighted tree.
 * Path must go through at least one node.
 * Returns maximum sum over all paths.
 */
export function maxPathSum(
  adj: AdjList,
  n: number,
  weights: number[],
  root = 0
): number {
  let maxSum = -Infinity;

  function dfs(v: number, parent: number): number {
    let maxGain = 0; // max gain going down one branch

    let best1 = 0; // best gain from first child branch
    let best2 = 0; // best gain from second child branch

    for (const u of adj[v]) {
      if (u === parent) continue;
      const gain = dfs(u, v);
      if (gain > best1) {
        best2 = best1;
        best1 = gain;
      } else if (gain > best2) {
        best2 = gain;
      }
    }

    // Path through v = weight[v] + best two branches
    const pathThroughV = weights[v] + best1 + best2;
    if (pathThroughV > maxSum) maxSum = pathThroughV;

    maxGain = weights[v] + best1;
    return maxGain;
  }

  dfs(root, -1);
  return maxSum;
}
